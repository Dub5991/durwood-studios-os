import { uuid, iso } from './calculations'

export function generateSeedData() {
  const now = new Date()
  const daysAgo = (n) => new Date(now.getTime() - n * 86400000).toISOString()

  const entities = [
    {
      id: 'op', name: 'D. Durwood', type: 'Individual', parentId: null,
      ownedBy: [], revenue: 0, expenses: 0, managementFeeOut: 0,
      distributionRate: 0, reserveRate: 0.15,
      assetValue: 2500000, liabilities: 120000,
      notes: 'Principal individual — all entities roll up here.', tags: ['founder'],
      createdAt: daysAgo(365)
    },
    {
      id: 'trust', name: 'Durwood Family Trust', type: 'Trust-Dynasty', parentId: 'op',
      ownedBy: ['op'], revenue: 0, expenses: 2000, managementFeeOut: 0,
      distributionRate: 0, reserveRate: 0.10,
      assetValue: 4800000, liabilities: 0,
      notes: 'Dynasty trust for multi-generational wealth preservation.', tags: ['trust', 'estate'],
      createdAt: daysAgo(300)
    },
    {
      id: 'hold', name: 'Durwood Holdings LLC', type: 'Holding', parentId: 'trust',
      ownedBy: ['trust'], revenue: 28800, expenses: 3500, managementFeeOut: 0,
      distributionRate: 0.70, reserveRate: 0.20,
      assetValue: 950000, liabilities: 45000,
      notes: 'Central holding company. Receives distributions from operating LLCs.', tags: ['holding'],
      createdAt: daysAgo(280)
    },
    {
      id: 'cr', name: 'DS Creative LLC', type: 'LLC', parentId: 'hold',
      ownedBy: ['hold'], revenue: 25000, expenses: 8000, managementFeeOut: 0.08,
      distributionRate: 0.60, reserveRate: 0.15,
      assetValue: 185000, liabilities: 12000,
      notes: 'Creative services arm — branding, design, content production.', tags: ['operating', 'creative'],
      createdAt: daysAgo(250)
    },
    {
      id: 'tech', name: 'DS Tech LLC', type: 'LLC', parentId: 'hold',
      ownedBy: ['hold'], revenue: 18000, expenses: 6500, managementFeeOut: 0.08,
      distributionRate: 0.60, reserveRate: 0.15,
      assetValue: 120000, liabilities: 8000,
      notes: 'Technology development — SaaS products & consulting.', tags: ['operating', 'tech'],
      createdAt: daysAgo(240)
    },
    {
      id: 'con', name: 'DS Consulting LLC', type: 'LLC', parentId: 'hold',
      ownedBy: ['hold'], revenue: 12000, expenses: 4000, managementFeeOut: 0.08,
      distributionRate: 0.60, reserveRate: 0.15,
      assetValue: 75000, liabilities: 5000,
      notes: 'Strategic consulting engagements.', tags: ['operating', 'consulting'],
      createdAt: daysAgo(220)
    },
    {
      id: 'mgmt', name: 'Durwood Management LLC', type: 'Management', parentId: 'hold',
      ownedBy: ['hold'], revenue: 4400, expenses: 18500, managementFeeOut: 0,
      distributionRate: 0, reserveRate: 0.10,
      assetValue: 45000, liabilities: 2000,
      notes: 'Central management — receives fees, pays operational salary.', tags: ['management'],
      createdAt: daysAgo(260)
    },
    {
      id: 're', name: 'DS Real Estate LLC', type: 'Real-Estate', parentId: 'hold',
      ownedBy: ['hold'], revenue: 8500, expenses: 3200, managementFeeOut: 0,
      distributionRate: 0.50, reserveRate: 0.25,
      assetValue: 890000, liabilities: 420000,
      notes: 'Real estate holdings — rental properties and land.', tags: ['real-estate'],
      createdAt: daysAgo(200)
    }
  ]

  const flows = [
    { id: 'f1', fromEntityId: 'cr', toEntityId: 'mgmt', type: 'management-fee', amount: 2000, frequency: 'monthly', description: 'Creative LLC management fee', isRecurring: true },
    { id: 'f2', fromEntityId: 'tech', toEntityId: 'mgmt', type: 'management-fee', amount: 1440, frequency: 'monthly', description: 'Tech LLC management fee', isRecurring: true },
    { id: 'f3', fromEntityId: 'con', toEntityId: 'mgmt', type: 'management-fee', amount: 960, frequency: 'monthly', description: 'Consulting LLC management fee', isRecurring: true },
    { id: 'f4', fromEntityId: 'cr', toEntityId: 'hold', type: 'distribution', amount: 10200, frequency: 'monthly', description: 'Creative LLC distribution to Holdings', isRecurring: true },
    { id: 'f5', fromEntityId: 'tech', toEntityId: 'hold', type: 'distribution', amount: 6900, frequency: 'monthly', description: 'Tech LLC distribution to Holdings', isRecurring: true },
    { id: 'f6', fromEntityId: 'con', toEntityId: 'hold', type: 'distribution', amount: 4800, frequency: 'monthly', description: 'Consulting LLC distribution to Holdings', isRecurring: true },
    { id: 'f7', fromEntityId: 'hold', toEntityId: 'trust', type: 'distribution', amount: 17430, frequency: 'monthly', description: 'Holdings distribution to Family Trust', isRecurring: true },
    { id: 'f8', fromEntityId: 'mgmt', toEntityId: 'op', type: 'salary', amount: 15000, frequency: 'monthly', description: 'Management salary to D. Durwood', isRecurring: true }
  ]

  const categories = ['Revenue', 'Operating Expense', 'Distribution', 'Management Fee', 'Salary', 'Capital', 'Maintenance', 'Professional Services']
  const transactions = [
    { id: 't1', entityId: 'cr', type: 'credit', amount: 25000, category: 'Revenue', description: 'Client retainer — Apex Brands', date: daysAgo(1), balance: 185000 },
    { id: 't2', entityId: 'cr', type: 'debit', amount: 3200, category: 'Operating Expense', description: 'Software subscriptions', date: daysAgo(2), balance: 181800 },
    { id: 't3', entityId: 'tech', type: 'credit', amount: 18000, category: 'Revenue', description: 'SaaS monthly recurring', date: daysAgo(3), balance: 120000 },
    { id: 't4', entityId: 'tech', type: 'debit', amount: 2800, category: 'Operating Expense', description: 'Cloud infrastructure', date: daysAgo(4), balance: 117200 },
    { id: 't5', entityId: 'con', type: 'credit', amount: 12000, category: 'Revenue', description: 'Strategy engagement — Meridian Corp', date: daysAgo(5), balance: 75000 },
    { id: 't6', entityId: 'hold', type: 'credit', amount: 21900, category: 'Distribution', description: 'Combined LLC distributions received', date: daysAgo(6), balance: 950000 },
    { id: 't7', entityId: 'mgmt', type: 'credit', amount: 4400, category: 'Management Fee', description: 'Combined management fees received', date: daysAgo(7), balance: 45000 },
    { id: 't8', entityId: 'mgmt', type: 'debit', amount: 15000, category: 'Salary', description: 'Monthly salary — D. Durwood', date: daysAgo(8), balance: 30000 },
    { id: 't9', entityId: 're', type: 'credit', amount: 8500, category: 'Revenue', description: 'Rental income — all properties', date: daysAgo(9), balance: 890000 },
    { id: 't10', entityId: 're', type: 'debit', amount: 1800, category: 'Maintenance', description: 'Property maintenance & repairs', date: daysAgo(10), balance: 888200 },
    { id: 't11', entityId: 'trust', type: 'debit', amount: 2000, category: 'Professional Services', description: 'Trust administration & legal', date: daysAgo(12), balance: 4798000 },
    { id: 't12', entityId: 'op', type: 'credit', amount: 15000, category: 'Salary', description: 'Salary received from Management LLC', date: daysAgo(14), balance: 2500000 }
  ]

  return {
    entities,
    flows,
    transactions,
    documents: [],
    settings: {
      folders: ['Entities', 'Contracts', 'Tax', 'Personal', 'Legacy'],
      protectionChecklist: {}
    },
    previousNetWorth: 9300000,
    lastSaved: iso()
  }
}
