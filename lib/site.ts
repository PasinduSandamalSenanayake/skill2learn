/** The site's main address. Search engines are given full links that start with this. */
export const SITE_URL = 'https://www.learn4skill.academy'

/**
 * The WhatsApp number students message to buy a paid course: the country code and number,
 * digits only, for example 94771234567. Until it is added, paid courses can't be bought.
 */
export const WHATSAPP_NUMBER = ''

/** Opens a WhatsApp chat with the message already written. null until the number is added. */
export function whatsappLink(message: string) {
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}` : null
}

export function buyMessage(course: string, price: string, email: string) {
  return `Hi! I’d like to buy the course “${course}” (${price}). My Learn4Skill email is ${email}.`
}
