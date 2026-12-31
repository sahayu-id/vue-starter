import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadConfig(baseUrl: string | undefined) {
  vi.resetModules()
  vi.stubEnv('VITE_API_BASE_URL', baseUrl)

  return (await import('@/core/config')).appConfig
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('API base URL configuration', () => {
  it.each([undefined, '', ' \t '])('uses /api for an empty value (%j)', async (value) => {
    expect((await loadConfig(value)).apiBaseUrl).toBe('/api')
  })

  it.each([
    ['/', '/'],
    ['/api/v2/', '/api/v2/'],
    [' /api/my%20path/ ', '/api/my%20path/'],
    ['http://localhost:8080', 'http://localhost:8080'],
    ['https://[::1]:8443/v1/', 'https://[::1]:8443/v1/'],
    ['HTTPS://API.example.com:443/v2', 'HTTPS://API.example.com:443/v2'],
    [
      'https://api.example.com/v2?key=value#section',
      'https://api.example.com/v2?key=value#section',
    ],
  ])('accepts %j and preserves the trimmed spelling', async (value, expected) => {
    expect((await loadConfig(value)).apiBaseUrl).toBe(expected)
  })

  it.each([
    'api/v2',
    'ftp://api.example.com',
    '//api.example.com',
    '///api.example.com',
    '/\\api.example.com',
    'https://',
    'https:///api.example.com',
    'https://?api.example.com',
    'http://[::1',
    'https://api.example.com:65536',
    'https://api .example.com',
    'https://api.\texample.com',
    'https://user:pass@api.example.com',
    '/api/%zz',
  ])('rejects %j at configuration load', async (value) => {
    await expect(loadConfig(value)).rejects.toThrow(
      'VITE_API_BASE_URL must be an absolute HTTP(S) URL without credentials or a root-relative path.',
    )
  })
})
