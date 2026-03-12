import { uuid, iso } from "./calculations.js";

export const generateSeedData = () => {
  const ids = {
    operator:   uuid(), trust:      uuid(), holding:    uuid(),
    creative:   uuid(), tech:       uuid(), consulting: uuid(), mgmt: uuid(),
  };

  const entities = [
    {
      id: ids.operator, name: "D. Durwood", type: "Individual",
      parentId: null, ownedBy: [],
      revenue: 0, expenses: 0, managementFeeOut: 0, distributionRate: 0, reserveRate: 0,
      assetValue: 2500000, liabilities: 120000,
      notes: "Principal operator and strategic architect of the Durwood wealth engine.",
      createdAt: iso(), tags: ["operator", "principal"],
    },
    {
      id: ids.trust, name: "Durwood Family Trust", type: "Trust-Dynasty",
      parentId: ids.operator, ownedBy: [{ entityId: ids.operator, percentage: 100 }],
      revenue: 0, expenses: 2000, managementFeeOut: 0, distributionRate: 0, reserveRate: 0.15,
      assetValue: 4800000, liabilities: 0,
      notes: "Dynasty trust — multi-generational wealth vessel. Holds 100% of Durwood Holdings.",
      createdAt: iso(), tags: ["trust", "dynasty", "apex"],
    },
    {
      id: ids.holding, name: "Durwood Holdings LLC", type: "Holding",
      parentId: ids.trust, ownedBy: [{ entityId: ids.trust, percentage: 100 }],
      revenue: 28800, expenses: 3500, managementFeeOut: 0, distributionRate: 0.70, reserveRate: 0.10,
      assetValue: 950000, liabilities: 45000,
      notes: "Central holding company. Aggregates distributions from all product LLCs.",
      createdAt: iso(), tags: ["holding", "aggregator"],
    },
    {
      id: ids.creative, name: "DS Creative LLC", type: "LLC",
      parentId: ids.holding, ownedBy: [{ entityId: ids.holding, percentage: 100 }],
      revenue: 25000, expenses: 8000, managementFeeOut: 0.08, distributionRate: 0.60, reserveRate: 0.10,
      assetValue: 185000, liabilities: 12000,
      notes: "Creative services product LLC — branding, design, content production.",
      createdAt: iso(), tags: ["product", "creative", "active"],
    },
    {
      id: ids.tech, name: "DS Tech LLC", type: "LLC",
      parentId: ids.holding, ownedBy: [{ entityId: ids.holding, percentage: 100 }],
      revenue: 18000, expenses: 6500, managementFeeOut: 0.08, distributionRate: 0.60, reserveRate: 0.10,
      assetValue: 120000, liabilities: 8000,
      notes: "Technology product LLC — SaaS tools, automation, software licensing.",
      createdAt: iso(), tags: ["product", "tech", "active"],
    },
    {
      id: ids.consulting, name: "DS Consulting LLC", type: "LLC",
      parentId: ids.holding, ownedBy: [{ entityId: ids.holding, percentage: 100 }],
      revenue: 12000, expenses: 4000, managementFeeOut: 0.08, distributionRate: 0.60, reserveRate: 0.10,
      assetValue: 75000, liabilities: 5000,
      notes: "Consulting product LLC — strategic advisory, structured engagements.",
      createdAt: iso(), tags: ["product", "consulting", "active"],
    },
    {
      id: ids.mgmt, name: "Durwood Management LLC", type: "Management",
      parentId: ids.holding, ownedBy: [{ entityId: ids.holding, percentage: 100 }],
      revenue: 4400, expenses: 8500, managementFeeOut: 0, distributionRate: 0, reserveRate: 0.05,
      assetValue: 45000, liabilities: 2000,
      notes: "Management company. Collects 8% fees from product LLCs. Employs D. Durwood at $15K/mo.",
      createdAt: iso(), tags: ["management", "employer"],
    },
  ];

  const flows = [
    { id: uuid(), fromEntityId: ids.creative,    toEntityId: ids.mgmt,    type: "management-fee", amount: 2000,  frequency: "monthly", description: "8% management fee — DS Creative",    isAutoCalculated: true },
    { id: uuid(), fromEntityId: ids.tech,         toEntityId: ids.mgmt,    type: "management-fee", amount: 1440,  frequency: "monthly", description: "8% management fee — DS Tech",       isAutoCalculated: true },
    { id: uuid(), fromEntityId: ids.consulting,   toEntityId: ids.mgmt,    type: "management-fee", amount: 960,   frequency: "monthly", description: "8% management fee — DS Consulting", isAutoCalculated: true },
    { id: uuid(), fromEntityId: ids.creative,     toEntityId: ids.holding, type: "distribution",   amount: 10200, frequency: "monthly", description: "60% net profit — DS Creative",       isAutoCalculated: true },
    { id: uuid(), fromEntityId: ids.tech,         toEntityId: ids.holding, type: "distribution",   amount: 6900,  frequency: "monthly", description: "60% net profit — DS Tech",           isAutoCalculated: true },
    { id: uuid(), fromEntityId: ids.consulting,   toEntityId: ids.holding, type: "distribution",   amount: 4800,  frequency: "monthly", description: "60% net profit — DS Consulting",     isAutoCalculated: true },
    { id: uuid(), fromEntityId: ids.holding,      toEntityId: ids.trust,   type: "distribution",   amount: 17430, frequency: "monthly", description: "70% distribution → Dynasty Trust",   isAutoCalculated: true },
    { id: uuid(), fromEntityId: ids.mgmt,         toEntityId: ids.operator,type: "salary",         amount: 15000, frequency: "monthly", description: "D. Durwood monthly salary",           isAutoCalculated: false },
  ];

  const now = Date.now();
  const transactions = [
    { id: uuid(), entityId: ids.creative,    type: "credit", amount: 25000, category: "Revenue",        description: "Monthly revenue — DS Creative",                date: new Date(now - 4 * 86400000).toISOString(), balance: 25000 },
    { id: uuid(), entityId: ids.tech,        type: "credit", amount: 18000, category: "Revenue",        description: "Monthly revenue — DS Tech",                    date: new Date(now - 4 * 86400000).toISOString(), balance: 18000 },
    { id: uuid(), entityId: ids.consulting,  type: "credit", amount: 12000, category: "Revenue",        description: "Monthly revenue — DS Consulting",               date: new Date(now - 3 * 86400000).toISOString(), balance: 12000 },
    { id: uuid(), entityId: ids.creative,    type: "debit",  amount: 8000,  category: "Operations",     description: "Monthly operating expenses — DS Creative",      date: new Date(now - 3 * 86400000).toISOString(), balance: 17000 },
    { id: uuid(), entityId: ids.tech,        type: "debit",  amount: 6500,  category: "Operations",     description: "Monthly operating expenses — DS Tech",          date: new Date(now - 2 * 86400000).toISOString(), balance: 11500 },
    { id: uuid(), entityId: ids.mgmt,        type: "credit", amount: 4400,  category: "Mgmt Fees",      description: "Aggregate management fees received",            date: new Date(now - 2 * 86400000).toISOString(), balance: 4400  },
    { id: uuid(), entityId: ids.mgmt,        type: "debit",  amount: 15000, category: "Payroll",        description: "D. Durwood — monthly salary disbursement",      date: new Date(now - 1 * 86400000).toISOString(), balance: -10600 },
    { id: uuid(), entityId: ids.holding,     type: "credit", amount: 21900, category: "Distributions",  description: "Aggregate distributions received from product LLCs", date: new Date(now - 1 * 86400000).toISOString(), balance: 21900 },
    { id: uuid(), entityId: ids.trust,       type: "credit", amount: 17430, category: "Distributions",  description: "70% distribution from Durwood Holdings",        date: new Date(now).toISOString(),              balance: 17430 },
  ];

  return {
    entities,
    flows,
    transactions,
    previousNetWorth: 0,
    lastSaved: iso(),
  };
};
