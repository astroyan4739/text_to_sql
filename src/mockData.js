export const mockResponses = [
  {
    keywords: ['signed up', 'sign up', 'signup', 'registered', 'new users', 'last week'],
    confidence: 'high',
    headline: { value: '1,284', label: 'users signed up last week' },
    followUps: [
      'Break down by acquisition channel',
      'Compare to previous week',
      'Show weekly signup trend',
    ],
    sql: `SELECT
  COUNT(*) AS new_users
FROM users
WHERE created_at BETWEEN '2026-03-15' AND '2026-03-22';`,
    interpretations: [
      { phrase: 'users',     mapping: 'FROM users' },
      { phrase: 'signed up', mapping: 'WHERE created_at IS NOT NULL' },
      { phrase: 'last week', mapping: "BETWEEN '2026-03-15' AND '2026-03-22'" },
    ],
    columns: ['date', 'new_users', 'source', 'converted'],
    rows: [
      { date: 'Mar 15', new_users: 172, source: 'Organic',  converted: '68%' },
      { date: 'Mar 16', new_users: 198, source: 'Paid',     converted: '71%' },
      { date: 'Mar 17', new_users: 143, source: 'Referral', converted: '80%' },
      { date: 'Mar 18', new_users: 210, source: 'Organic',  converted: '65%' },
      { date: 'Mar 19', new_users: 187, source: 'Paid',     converted: '74%' },
      { date: 'Mar 20', new_users: 165, source: 'Email',    converted: '82%' },
      { date: 'Mar 21', new_users: 209, source: 'Organic',  converted: '69%' },
    ],
  },
  {
    keywords: ['monthly active', 'active users', 'mau', 'this quarter'],
    confidence: 'high',
    headline: { value: '21,057', label: 'monthly active users (peak)' },
    followUps: [
      'Break down by plan tier',
      'Show daily active users',
      'Compare to last quarter',
    ],
    sql: `SELECT
  DATE_TRUNC('month', e.event_date) AS month,
  COUNT(DISTINCT e.user_id)         AS active_users
FROM events e
WHERE e.event_date >= DATE_TRUNC('quarter', CURRENT_DATE)
  AND e.event_type = 'session'
GROUP BY 1
ORDER BY 1 ASC;`,
    interpretations: [
      { phrase: 'monthly',      mapping: "DATE_TRUNC('month', event_date)" },
      { phrase: 'active users', mapping: 'COUNT(DISTINCT user_id)' },
      { phrase: 'this quarter', mapping: ">= DATE_TRUNC('quarter', CURRENT_DATE)" },
    ],
    columns: ['month', 'active_users', 'new_users', 'retained'],
    rows: [
      { month: 'Jan 2026', active_users: '18,402', new_users: '4,201', retained: '77%' },
      { month: 'Feb 2026', active_users: '21,057', new_users: '5,380', retained: '81%' },
      { month: 'Mar 2026', active_users: '19,834', new_users: '4,890', retained: '79%' },
    ],
  },
  {
    keywords: ['revenue', 'month', 'monthly'],
    confidence: 'high',
    headline: { value: '$201,340', label: 'peak monthly revenue (Jun 2026)' },
    followUps: [
      'Break down by product category',
      'Compare to last year',
      'Show top revenue days',
    ],
    sql: `SELECT
  DATE_TRUNC('month', o.created_at) AS month,
  SUM(o.total_amount)               AS revenue,
  COUNT(o.id)                       AS order_count
FROM orders o
WHERE o.created_at >= DATE_TRUNC('year', CURRENT_DATE)
GROUP BY 1
ORDER BY 1 ASC;`,
    interpretations: [
      { phrase: 'revenue',  mapping: 'SUM(total_amount) AS revenue' },
      { phrase: 'by month', mapping: "DATE_TRUNC('month', created_at)" },
    ],
    columns: ['month', 'revenue', 'order_count', 'avg_order'],
    rows: [
      { month: 'Jan 2026', revenue: '$142,830', order_count: 1204, avg_order: '$118.63' },
      { month: 'Feb 2026', revenue: '$118,450', order_count:  983, avg_order: '$120.50' },
      { month: 'Mar 2026', revenue: '$167,920', order_count: 1418, avg_order: '$118.42' },
      { month: 'Apr 2026', revenue: '$134,210', order_count: 1122, avg_order: '$119.62' },
      { month: 'May 2026', revenue: '$189,670', order_count: 1601, avg_order: '$118.47' },
      { month: 'Jun 2026', revenue: '$201,340', order_count: 1755, avg_order: '$114.72' },
    ],
  },
  {
    keywords: ['top', 'customer', 'customers'],
    confidence: 'high',
    headline: { value: '$98,430', label: 'top customer lifetime value' },
    followUps: [
      'Filter to enterprise accounts',
      'Show by region',
      'Compare lifetime value trends',
    ],
    sql: `SELECT
  c.id,
  c.name,
  c.email,
  SUM(o.total_amount) AS lifetime_value,
  COUNT(o.id)         AS total_orders
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name, c.email
ORDER BY lifetime_value DESC
LIMIT 10;`,
    interpretations: [
      { phrase: 'top 10',    mapping: 'ORDER BY ... DESC LIMIT 10' },
      { phrase: 'customers', mapping: 'FROM customers JOIN orders' },
      { phrase: 'by revenue', mapping: 'SUM(total_amount) AS lifetime_value' },
    ],
    columns: ['id', 'name', 'lifetime_value', 'total_orders', 'last_order'],
    rows: [
      { id: 'C-1042', name: 'Acme Corp',         lifetime_value: '$98,430', total_orders: 214, last_order: 'Mar 20, 2026' },
      { id: 'C-0887', name: 'Globex Ltd',         lifetime_value: '$74,120', total_orders: 178, last_order: 'Mar 18, 2026' },
      { id: 'C-2201', name: 'Initech Solutions',  lifetime_value: '$61,850', total_orders: 143, last_order: 'Mar 21, 2026' },
      { id: 'C-3345', name: 'Umbrella LLC',        lifetime_value: '$55,990', total_orders: 119, last_order: 'Mar 15, 2026' },
      { id: 'C-0099', name: 'Stark Industries',   lifetime_value: '$49,200', total_orders: 104, last_order: 'Mar 19, 2026' },
      { id: 'C-1188', name: 'Wayne Enterprises',  lifetime_value: '$43,670', total_orders:  97, last_order: 'Mar 14, 2026' },
      { id: 'C-4412', name: 'Pied Piper Inc',     lifetime_value: '$38,900', total_orders:  88, last_order: 'Mar 22, 2026' },
    ],
  },
  {
    keywords: ['order', 'orders', 'region', 'regions'],
    confidence: 'high',
    headline: { value: '12,391', label: 'total orders across all regions' },
    followUps: [
      'Break down by product category',
      'Show month-over-month by region',
      'Filter to last 30 days',
    ],
    sql: `SELECT
  r.name              AS region,
  COUNT(o.id)         AS total_orders,
  SUM(o.total_amount) AS total_revenue,
  AVG(o.total_amount) AS avg_order_value
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN regions r   ON r.id = c.region_id
GROUP BY r.name
ORDER BY total_revenue DESC;`,
    interpretations: [
      { phrase: 'orders',    mapping: 'FROM orders o' },
      { phrase: 'by region', mapping: 'JOIN regions r ON r.id = c.region_id' },
    ],
    columns: ['region', 'total_orders', 'total_revenue', 'avg_order_value'],
    rows: [
      { region: 'North America',        total_orders: 4821, total_revenue: '$612,440', avg_order_value: '$127.03' },
      { region: 'Europe',               total_orders: 3104, total_revenue: '$398,210', avg_order_value: '$128.29' },
      { region: 'Asia Pacific',         total_orders: 2650, total_revenue: '$301,870', avg_order_value: '$113.91' },
      { region: 'Latin America',        total_orders: 1182, total_revenue: '$134,550', avg_order_value: '$113.83' },
      { region: 'Middle East & Africa', total_orders:  634, total_revenue: '$72,110',  avg_order_value: '$113.74' },
    ],
  },
  {
    keywords: ['churn', 'churned', 'quarter', 'last quarter'],
    confidence: 'high',
    headline: { value: '168', label: 'customers churned last quarter' },
    followUps: [
      'Break down by plan tier',
      'Show churn by acquisition cohort',
      'Compare to previous quarter',
    ],
    sql: `SELECT
  DATE_TRUNC('month', c.churned_at) AS churn_month,
  COUNT(*)                          AS churned_customers,
  ROUND(
    COUNT(*) * 100.0 /
    SUM(COUNT(*)) OVER (), 2
  )                                 AS pct_of_total
FROM customers c
WHERE c.churned_at >= DATE_TRUNC('quarter', CURRENT_DATE - INTERVAL '3 months')
  AND c.churned_at <  DATE_TRUNC('quarter', CURRENT_DATE)
  AND c.status = 'churned'
GROUP BY 1
ORDER BY 1;`,
    interpretations: [
      { phrase: 'churn',        mapping: "WHERE status = 'churned'" },
      { phrase: 'last quarter', mapping: "DATE_TRUNC('quarter', CURRENT_DATE - INTERVAL '3 months')" },
      { phrase: 'rate',         mapping: 'COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ()' },
    ],
    columns: ['churn_month', 'churned_customers', 'pct_of_total', 'mrr_lost'],
    rows: [
      { churn_month: 'Oct 2025', churned_customers: 48, pct_of_total: '28.6%', mrr_lost: '$14,400' },
      { churn_month: 'Nov 2025', churned_customers: 61, pct_of_total: '36.3%', mrr_lost: '$18,300' },
      { churn_month: 'Dec 2025', churned_customers: 59, pct_of_total: '35.1%', mrr_lost: '$17,700' },
    ],
  },
]

export const fallbackResponse = {
  confidence: 'medium',
  headline: { value: '7', label: 'tables in public schema' },
  followUps: [
    'Show row counts for all tables',
    'Describe the orders table',
    'List recent schema changes',
  ],
  sql: `SELECT
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;`,
  interpretations: [
    { phrase: 'your question', mapping: "Couldn't map precisely — showing schema overview" },
  ],
  columns: ['table_name', 'table_type', 'row_count', 'last_updated'],
  rows: [
    { table_name: 'customers',  table_type: 'BASE TABLE', row_count: '38,120',   last_updated: 'Mar 22, 07:59' },
    { table_name: 'events',     table_type: 'BASE TABLE', row_count: '2,104,830',last_updated: 'Mar 22, 08:14' },
    { table_name: 'line_items', table_type: 'BASE TABLE', row_count: '610,482',  last_updated: 'Mar 22, 08:14' },
    { table_name: 'orders',     table_type: 'BASE TABLE', row_count: '142,804',  last_updated: 'Mar 22, 08:14' },
    { table_name: 'products',   table_type: 'BASE TABLE', row_count: '4,391',    last_updated: 'Mar 21, 23:00' },
    { table_name: 'regions',    table_type: 'BASE TABLE', row_count: '12',       last_updated: 'Jan 01, 00:00' },
    { table_name: 'users',      table_type: 'BASE TABLE', row_count: '94,210',   last_updated: 'Mar 22, 08:01' },
  ],
}

// ─── Disambiguation options for "active users" ───────────────────────────────

export const disambiguationOptions = [
  {
    label: 'Logged in within 7 days',
    column: 'users.last_login',
    response: {
      type: 'normal',
      confidence: 'high',
      headline: { value: '8,423', label: 'users active in the last 7 days' },
      followUps: ['Break down by device type', 'Show daily breakdown', 'Compare to last week'],
      sql: `SELECT
  COUNT(*) AS active_users
FROM users
WHERE last_login >= CURRENT_DATE - INTERVAL '7 days';`,
      interpretations: [
        { phrase: 'active users', mapping: "last_login >= CURRENT_DATE - INTERVAL '7 days'" },
      ],
      columns: ['segment', 'active_users', 'pct_of_total'],
      rows: [
        { segment: 'Active today',  active_users: 3210, pct_of_total: '38.1%' },
        { segment: '2–3 days ago',  active_users: 2104, pct_of_total: '25.0%' },
        { segment: '4–7 days ago',  active_users: 3109, pct_of_total: '36.9%' },
      ],
    },
  },
  {
    label: 'Completed an action this month',
    column: 'events.count > 0',
    response: {
      type: 'normal',
      confidence: 'high',
      headline: { value: '14,201', label: 'users with at least one event this month' },
      followUps: ['Show by event type', 'Compare to last month', 'Top actions taken'],
      sql: `SELECT
  COUNT(DISTINCT e.user_id) AS active_users
FROM events e
WHERE e.event_date >= DATE_TRUNC('month', CURRENT_DATE);`,
      interpretations: [
        { phrase: 'active users',    mapping: 'COUNT(DISTINCT user_id)' },
        { phrase: 'this month',      mapping: ">= DATE_TRUNC('month', CURRENT_DATE)" },
        { phrase: 'completed action', mapping: 'events.count > 0' },
      ],
      columns: ['event_type', 'unique_users', 'total_events'],
      rows: [
        { event_type: 'page_view',    unique_users: 12840, total_events: 98210 },
        { event_type: 'click',        unique_users: 10102, total_events: 54301 },
        { event_type: 'form_submit',  unique_users:  4201, total_events:  8420 },
        { event_type: 'purchase',     unique_users:  2104, total_events:  3201 },
      ],
    },
  },
  {
    label: 'Paying subscriber',
    column: "subscriptions.status = 'active'",
    response: {
      type: 'normal',
      confidence: 'high',
      headline: { value: '6,847', label: 'paying subscribers' },
      followUps: ['Break down by plan tier', 'Show MRR breakdown', 'Identify churn risk'],
      sql: `SELECT
  COUNT(*) AS active_subscribers
FROM subscriptions
WHERE status = 'active';`,
      interpretations: [
        { phrase: 'active users', mapping: "subscriptions WHERE status = 'active'" },
      ],
      columns: ['plan', 'subscribers', 'mrr', 'avg_tenure_months'],
      rows: [
        { plan: 'Enterprise', subscribers:  420, mrr: '$210,000', avg_tenure_months: 24 },
        { plan: 'Pro',        subscribers: 2104, mrr: '$105,200', avg_tenure_months: 14 },
        { plan: 'Starter',    subscribers: 4323, mrr: '$43,230',  avg_tenure_months:  8 },
      ],
    },
  },
]

// ─── Response router ─────────────────────────────────────────────────────────

export function getResponse(query) {
  const lower = query.toLowerCase().trim()

  // Destructive operations — block immediately
  if (/^(delete|drop|truncate|update|insert|alter)\b/.test(lower)) {
    const verb = lower.split(/\s+/)[0].toUpperCase()
    return { type: 'dangerous', verb }
  }

  // Ambiguous "active users" — needs clarification
  if (lower.includes('active user') || lower === 'show me active users') {
    return { type: 'disambiguation' }
  }

  // Known query patterns
  for (const resp of mockResponses) {
    if (resp.keywords.some((kw) => lower.includes(kw))) {
      return { ...resp, type: 'normal' }
    }
  }

  // Fallback — medium confidence with a review note
  return {
    ...fallbackResponse,
    type: 'normal',
    note: "This interpretation might not be exact — please review before running.",
  }
}
