begin;

alter table rv_first_party.product_day
  drop constraint product_day_metric_check,
  add constraint product_day_metric_check check (
    metric in ('test_start', 'test_complete', 'paywall_view', 'test_checkout')
    or (metric in ('free_result_view', 'premium_offer_view')
      and product in ('adhd_test', 'autism_test', 'audhd_test', 'audhd_test_no'))
  );

commit;
