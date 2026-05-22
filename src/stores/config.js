import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { timezoneList, localeList, DEFAULT_TIMEZONE, DEFAULT_LOCALE } from '@/config'

const STORAGE_KEY_TIMEZONE = 'app_timezone'
const STORAGE_KEY_LOCALE = 'app_locale'

const storage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value)
    } catch {
      console.warn(`Failed to save ${key} to localStorage`)
    }
  },
}

const getBrowserTimezone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return DEFAULT_TIMEZONE
  }
}

const getBrowserLocale = () => {
  try {
    return navigator.language || navigator.userLanguage || DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}

const getInitialTimezone = () => {
  return storage.getItem(STORAGE_KEY_TIMEZONE) || getBrowserTimezone() || DEFAULT_TIMEZONE
}

const getInitialLocale = () => {
  return storage.getItem(STORAGE_KEY_LOCALE) || getBrowserLocale() || DEFAULT_LOCALE
}

const isValidTimezone = (value) => {
  return timezoneList.some((item) => item.value === value)
}

const isValidLocale = (value) => {
  return localeList.some((item) => item.value === value)
}

export const useConfigStore = defineStore('config', () => {
  const timezone = ref(getInitialTimezone())
  const locale = ref(getInitialLocale())

  const currentTimezoneLabel = computed(() => {
    return timezoneList.find((item) => item.value === timezone.value)?.label || timezone.value
  })

  const currentLocaleLabel = computed(() => {
    return localeList.find((item) => item.value === locale.value)?.label || locale.value
  })

  const setTimezone = (newTimezone) => {
    if (isValidTimezone(newTimezone)) {
      timezone.value = newTimezone
      storage.setItem(STORAGE_KEY_TIMEZONE, newTimezone)
    }
  }

  const setLocale = (newLocale) => {
    if (isValidLocale(newLocale)) {
      locale.value = newLocale
      storage.setItem(STORAGE_KEY_LOCALE, newLocale)
    }
  }

  return {
    timezone,
    locale,
    currentTimezoneLabel,
    currentLocaleLabel,
    setTimezone,
    setLocale,
  }
})
