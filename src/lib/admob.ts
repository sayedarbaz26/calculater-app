import { Capacitor } from '@capacitor/core'
import { AdMob, type BannerAdOptions, BannerAdSize, BannerAdPosition, RewardAdPluginEvents, type AdMobRewardItem, type AdLoadInfo, type AdMobError } from '@capacitor-community/admob'

export interface AdConfig {
  banner: string
  interstitial: string
  rewarded: string
}

const TEST_ADS: AdConfig = {
  banner: 'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
}

const PROD_ADS: AdConfig = {
  banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Replace with your banner ad unit ID
  interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Replace with your interstitial ad unit ID
  rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Replace with your rewarded ad unit ID
}

const isNative = Capacitor.isNativePlatform()
const ads = isNative ? PROD_ADS : TEST_ADS

let bannerShowing = false
let rewardedResolver: ((value: boolean) => void) | null = null

export async function initAdMob() {
  if (!isNative) return
  try {
    await AdMob.initialize()
    await setupRewardListener()
  } catch (e) {
    console.warn('AdMob init failed:', e)
  }
}

async function setupRewardListener() {
  try {
    await AdMob.addListener(RewardAdPluginEvents.Loaded, (info: AdLoadInfo) => console.log('Rewarded ad loaded', info))
    await AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (err: AdMobError) => console.warn('Rewarded ad failed to load:', err))
    await AdMob.addListener(RewardAdPluginEvents.Showed, () => console.log('Rewarded ad showed'))
    await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
      loadRewardedAd()
      if (rewardedResolver) { rewardedResolver(false); rewardedResolver = null }
    })
    await AdMob.addListener(RewardAdPluginEvents.Rewarded, (reward: AdMobRewardItem) => {
      console.log('Reward received:', reward)
      if (rewardedResolver) { rewardedResolver(true); rewardedResolver = null }
    })
  } catch (e) {
    console.warn('Reward listener setup failed:', e)
  }
}

export async function showBanner() {
  if (!isNative || bannerShowing) return
  try {
    const options: BannerAdOptions = {
      adId: ads.banner,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: !isNative,
    }
    await AdMob.showBanner(options)
    bannerShowing = true
  } catch (e) {
    console.warn('Banner show failed:', e)
  }
}

export async function hideBanner() {
  if (!isNative || !bannerShowing) return
  try {
    await AdMob.hideBanner()
    bannerShowing = false
  } catch (e) {
    console.warn('Banner hide failed:', e)
  }
}

export async function loadRewardedAd() {
  if (!isNative) return
  try {
    await AdMob.prepareRewardVideoAd({ adId: ads.rewarded, isTesting: !isNative })
  } catch (e) {
    console.warn('Rewarded ad prepare failed:', e)
  }
}

export function showRewardedAd(): Promise<boolean> {
  if (!isNative) return Promise.resolve(true) // Auto-resolve in browser for testing
  return new Promise((resolve) => {
    rewardedResolver = resolve
    AdMob.showRewardVideoAd().catch(() => {
      if (rewardedResolver) { rewardedResolver(false); rewardedResolver = null }
    })
  })
}

export async function prepareInterstitial() {
  if (!isNative) return
  try {
    await AdMob.prepareInterstitial({ adId: ads.interstitial, isTesting: !isNative })
  } catch (e) {
    console.warn('Interstitial prepare failed:', e)
  }
}

export async function showInterstitial() {
  if (!isNative) return
  try {
    await AdMob.showInterstitial()
  } catch (e) {
    console.warn('Interstitial show failed:', e)
  }
}