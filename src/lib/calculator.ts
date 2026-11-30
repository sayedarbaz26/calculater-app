const expressionPattern = /^[\d.+\-*/()\s]+$/

export function evaluateExpression(expression: string): number {
  const input = expression.replace(/\s+/g, '')
  if (!input || !expressionPattern.test(input)) throw new Error('Enter a valid calculation')
  let index = 0

  const parseNumber = (): number => {
    if (input[index] === '(') {
      index += 1
      const value = parseAdditive()
      if (input[index] !== ')') throw new Error('Unmatched parenthesis')
      index += 1
      return value
    }
    const start = index
    if (input[index] === '+' || input[index] === '-') index += 1
    let digits = 0
    while (/[0-9]/.test(input[index] ?? '')) { index += 1; digits += 1 }
    if (input[index] === '.') {
      index += 1
      while (/[0-9]/.test(input[index] ?? '')) { index += 1; digits += 1 }
    }
    if (!digits) throw new Error('Enter a number')
    const value = Number(input.slice(start, index))
    if (!Number.isFinite(value)) throw new Error('Calculation is too large')
    return value
  }

  const parseMultiplicative = (): number => {
    let value = parseNumber()
    while (input[index] === '*' || input[index] === '/') {
      const operator = input[index++]
      const right = parseNumber()
      if (operator === '/' && right === 0) throw new Error('Cannot divide by zero')
      value = operator === '*' ? value * right : value / right
    }
    return value
  }

  const parseAdditive = (): number => {
    let value = parseMultiplicative()
    while (input[index] === '+' || input[index] === '-') {
      const operator = input[index++]
      const right = parseMultiplicative()
      value = operator === '+' ? value + right : value - right
    }
    return value
  }

  const result = parseAdditive()
  if (index !== input.length || !Number.isFinite(result)) throw new Error('Enter a valid calculation')
  return Number(result.toFixed(2))
}

export function parseAmountToPaise(value: string): number {
  const clean = value.trim().replace(/,/g, '')
  if (!/^\d+(?:\.\d{1,2})?$/.test(clean)) throw new Error('Enter an amount with up to two decimal places')
  const [rupees, paise = ''] = clean.split('.')
  const result = Number(rupees) * 100 + Number(paise.padEnd(2, '0'))
  if (!Number.isSafeInteger(result) || result <= 0) throw new Error('Amount must be greater than zero and within the supported range')
  return result
}

export function sumPaise(values: string[]): number {
  return values.reduce((sum, value) => sum + parseAmountToPaise(value), 0)
}

export function formatINR(amountPaise: number, withDecimals = false): string {
  const rupees = amountPaise / 100
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: withDecimals || amountPaise % 100 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rupees)
}
