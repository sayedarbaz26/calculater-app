import { describe, expect, it } from 'vitest'
import { evaluateExpression, formatINR, sumPaise } from './calculator'

describe('expense calculator arithmetic', () => {
  it('follows normal operator precedence', () => {
    expect(evaluateExpression('2000 + 500 * 2')).toBe(3000)
  })

  it('supports parentheses and division', () => {
    expect(evaluateExpression('(900 + 300) / 4')).toBe(300)
  })

  it('rejects incomplete or unsafe expressions', () => {
    expect(() => evaluateExpression('2 +')).toThrow()
    expect(() => evaluateExpression('2 ** 4')).toThrow()
  })

  it('adds monetary values in integer paise', () => {
    expect(sumPaise(['0.10', '0.20', '12.34'])).toBe(1264)
  })

  it('formats amounts as Indian rupees', () => {
    expect(formatINR(435000)).toContain('4,350')
  })
})
