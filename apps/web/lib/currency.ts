/**
 * Белорусский рубль (BYN) — отображение в UI.
 * @see https://www.nbrb.by — официальный курс и код ISO 4217: BYN
 */

export const BYN = "Br"

const formatAmount = (n: number) => n.toLocaleString("be-BY")

/** «150 Br» */
export const withByn = (amount: number) => `${formatAmount(amount)} ${BYN}`

/** «150 Br/час» */
export const hourlyByn = (amount: number) => `${formatAmount(amount)} ${BYN}/час`
