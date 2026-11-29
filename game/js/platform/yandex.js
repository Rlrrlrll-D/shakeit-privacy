// Адаптер Android-сборки для RuStore: реклама Яндекса (Yandex Mobile Ads SDK) через свой нативный плагин
// YandexAds (native/android/.../YandexAdsPlugin.java). Google AdMob в России рекламу не показывает,
// поэтому в сборке для RuStore вместо него этот адаптер (выбор: platform.js по FLAVOR). Интерфейс тот же, что у admob.js.
//
// Плагин грузит объявления заранее; если к моменту показа объявления нет — ролика нет, игра идёт дальше.
// Идентификаторы блоков — из config.js (YANDEX_ADS); пока там демо-блоки Яндекса, они ничего не оплачивают.
import { YANDEX_ADS } from '../config.js';

const INIT_WAIT = 10;   // с: дольше ждать поднятия SDK не будем — ролика просто не будет

export function createYandex(plugin) {
    let ready = null;

    const canShow = async (kind) => {
        try {
            await ready;
            const { loaded } = await plugin.isLoaded({ kind });
            return Boolean(loaded);
        } catch (e) {
            return false;
        }
    };

    const show = async (kind) => {
        await ready;
        const result = await plugin.show({ kind });
        return kind === 'rewarded' ? Boolean(result.shown && result.rewarded) : Boolean(result.shown);
    };

    return {
        name: 'yandex',
        async init() {
            // Игра не ждёт рекламу: SDK поднимается в фоне
            ready = Promise.race([
                plugin.initialize({ interstitial: YANDEX_ADS.interstitial, rewarded: YANDEX_ADS.rewarded }),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Яндекс молчит')), INIT_WAIT * 1000))
            ]);
            ready.catch(() => {});
        },
        loadingStart() {},
        loadingStop() {},
        gameplayStart() {},
        gameplayStop() {},
        muted: false,
        onMuteChange() {},
        ads: {
            supportsRewarded: true,
            supportsInterstitial: true,
            canShowRewarded: () => canShow('rewarded'),
            canShowInterstitial: () => canShow('interstitial'),
            showRewarded: () => show('rewarded'),
            showInterstitial: () => show('interstitial')
        }
    };
}
