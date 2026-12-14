/*
 * Copyright (c) 2023-2026, Diabeloop
 *
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

import i18next from 'i18next'

const NUMERIC_STRING_REGEX = /^[+\-−]?\d+(\.\d+)?$/

export const ensureNumeric = (value: number | undefined | null): number => {
  return !value || isNaN(value) ? 0 : value
}


export const formatNumberForLang = (decimal: number | string, minimumFractionDigit?: number): string => {
  /* Some missing values are represented as --, so we keep it */
  if (decimal === '--') {
    return decimal
  }
  const lang = i18next.language
  const formatter = Intl.NumberFormat(lang, {
    minimumFractionDigits: minimumFractionDigit !== null ? minimumFractionDigit : 1,
    maximumFractionDigits: 3
  })
  if (typeof decimal === "string") {
    // Only numeric strings (e.g. "+1.5") are localized, other strings (e.g. times) are kept as is
    if (lang !== 'en' && NUMERIC_STRING_REGEX.test(decimal)) {
      return decimal.replace(".", ",")
    } else {
      return decimal
    }
  }
  return formatter.format(decimal)
}
