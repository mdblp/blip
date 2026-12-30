import mediaQuery from 'css-mediaquery'

const DEFAULT_MOBILE_WIDTH_PX = 400
const DEFAULT_MOBILE_HEIGHT_PX = 800

// Use hover = 'hover' for a narrow window on a computer with a mouse
export const mockMobileScreen = (hover: 'none' | 'hover' = 'none') => {
  mockScreen({ width: DEFAULT_MOBILE_WIDTH_PX, height: DEFAULT_MOBILE_HEIGHT_PX, orientation: 'portrait', hover })
}

// A phone turned to landscape
export const mockMobileLandscapeScreen = () => {
  mockScreen({ width: DEFAULT_MOBILE_HEIGHT_PX, height: DEFAULT_MOBILE_WIDTH_PX, orientation: 'landscape', hover: 'none', pointer: 'coarse' })
}

// A tablet in landscape: both sides are above the mobile breakpoint
export const mockTabletLandscapeScreen = () => {
  mockScreen({ width: 1024, height: 768, orientation: 'landscape', hover: 'none', pointer: 'coarse' })
}

const mockScreen = (values: Record<string, string | number>) => {
  globalThis.matchMedia = (query: string): MediaQueryList => ({
    matches: mediaQuery.match(query, values),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true
  })
}

// jsdom does not compute the layout: give the elements the screen width (e.g. the daily chart)
// Call jest.restoreAllMocks() after the test, as it mocks every HTMLElement
export const mockMobileElementWidth = () => {
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(DEFAULT_MOBILE_WIDTH_PX)
}
