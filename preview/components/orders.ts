// Sample rows for the table examples: orders with a customer, a status, an amount and a date.
export interface Order {
  id: number
  customer: string
  email: string
  status: 'Paid' | 'Pending' | 'Refunded' | 'Failed'
  amount: number
  placed: string
  shipped: boolean
}

const names = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Linus Torvalds', 'Margaret Hamilton', 'Barbara Liskov',
  'Dennis Ritchie', 'Frances Allen', 'Ken Thompson', 'Radia Perlman', 'Donald Knuth', 'Hedy Lamarr', 'Edsger Dijkstra', 'Annie Easley']
const statuses: Order['status'][] = ['Paid', 'Paid', 'Paid', 'Pending', 'Refunded', 'Failed']

export function makeOrders(count: number): Order[] {
  return Array.from({ length: count }, (_, i) => {
    const name = names[(i * 7) % names.length]!
    const day = 1 + ((i * 11) % 28)
    return {
      id: 1001 + i,
      customer: name,
      email: `${name.split(' ')[0]!.toLowerCase()}@example.com`,
      status: statuses[(i * 5) % statuses.length]!,
      amount: Math.round(((i * 37) % 450) * 100 + 1999 + (i % 7) * 31) / 100,
      placed: `2026-${String(1 + (i % 12)).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      shipped: i % 3 !== 0
    }
  })
}
