param(
  [Parameter(Mandatory)] [string] $CsvPath
)

$ErrorActionPreference = 'Stop'
$lines = Get-Content -LiteralPath $CsvPath -Encoding utf8
$headerIndex = 0
while ($headerIndex -lt $lines.Count -and $lines[$headerIndex] -notlike 'Dag,Kampanjstatus,Kampanj,*') {
  $headerIndex++
}
if ($headerIndex -eq $lines.Count) {
  throw 'Report needs the Swedish Google Ads campaign table in CSV format, segmented by day.'
}

$campaign = 'NO | AuDHD | Search | Exact'
$dates = [Collections.Generic.HashSet[string]]::new()
$stockholm = [TimeZoneInfo]::FindSystemTimeZoneById('Europe/Stockholm')
$today = [TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow, $stockholm).ToString('yyyy-MM-dd')
$sourceDate = [TimeZoneInfo]::ConvertTime([DateTimeOffset](Get-Item -LiteralPath $CsvPath).LastWriteTimeUtc, $stockholm).ToString('yyyy-MM-dd')
$values = foreach ($row in ($lines[$headerIndex..($lines.Count - 1)] | ConvertFrom-Csv)) {
  if ($row.Kampanj -cne $campaign -or $row.Dag -notmatch '^\d{4}-\d{2}-\d{2}$') { continue }
  $day = [DateTime]::ParseExact($row.Dag, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture).ToString('yyyy-MM-dd')
  $currency = $row.Valutakod
  # This report's configured account currency uses two fractional digits.
  if ($currency -cne 'SEK' -or $day -gt $today -or -not $dates.Add($day)) {
    throw 'Unexpected account currency, future day or duplicate date in the campaign rows.'
  }
  $spend = $row.Kostnad -replace '\s', ''
  $impressions = $row.'Visn.' -replace '\s', ''
  $clicks = $row.Klick -replace '\s', ''
  if ($spend -notmatch '^\d+(,\d{2})?$' -or $impressions -notmatch '^\d+$' -or $clicks -notmatch '^\d+$') {
    throw 'Unexpected cost or counter format in the campaign rows.'
  }
  $spendMinor = [long](100 * [decimal]::Parse($spend, [Globalization.CultureInfo]::GetCultureInfo('sv-SE')))
  if ([long]$clicks -gt [long]$impressions) { throw 'Clicks exceed impressions in the campaign rows.' }
  $partial = if ($day -ge $sourceDate) { 'true' } else { 'false' }
  "('$day'::date,'$currency',$spendMinor,$impressions,$clicks,$partial)"
}
if (!$values) { throw 'The verified Norwegian campaign is missing from this report.' }

@"
insert into rv_first_party.norway_ads_daily (day,currency,spend_minor,impressions,clicks,partial)
values $($values -join ",`n")
on conflict (day) do update set currency=excluded.currency, spend_minor=excluded.spend_minor,
  impressions=excluded.impressions, clicks=excluded.clicks, partial=excluded.partial, imported_at=now()
where not excluded.partial or norway_ads_daily.partial;
"@
