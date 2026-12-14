#define ESP_SLEEP_WAKEUP_EXT1 1
#define ESP_PD_DOMAIN_RTC_PERIPH 0
#define ESP_PD_OPTION_ON 1
#define ESP_EXT1_WAKEUP_ANY_LOW 1
int esp_sleep_get_wakeup_cause(); unsigned long long esp_sleep_get_ext1_wakeup_status(); void esp_sleep_pd_config(int,int); void esp_sleep_enable_ext1_wakeup(unsigned long long,int); void esp_deep_sleep_start();
