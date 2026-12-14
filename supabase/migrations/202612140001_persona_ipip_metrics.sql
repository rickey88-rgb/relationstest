-- Pending review. Extends only the Persona counters permitted by 202612100002.
begin;
set local lock_timeout = '5s';
alter table rv_first_party.product_day
  drop constraint product_day_metric_check,
  add constraint product_day_metric_check check (
    metric in ('test_start','test_complete','paywall_view','test_checkout',
      'product_landing_view','test_progress_25','test_progress_50','test_progress_75')
    or (metric in ('free_result_view','premium_offer_view')
      and product in ('adhd_test','autism_test','audhd_test','audhd_test_no'))
    or (metric = 'free_result_view' and product in ('healthy_relationship_test','red_flags_quickcheck'))
    or (product = 'persona_test' and metric in (
      'free_result_view','persona_start_click','persona_more_click',
      'persona_share_preview','persona_share_save','persona_share_native'))
    or (metric = 'book_checkout_start'
      and product in ('adhd_deluxe','audhd_bok','autism_bok','overthinking_book','lite_autism_book','steinler_book','hjernen_i_kryssild'))
  );
commit;
