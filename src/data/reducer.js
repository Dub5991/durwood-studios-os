export function reducer(state, action) {
  switch (action.type) {
    case 'ADD_ENTITY':
      return { ...state, entities: [...state.entities, action.payload] }

    case 'UPDATE_ENTITY':
      return {
        ...state,
        entities: state.entities.map(e =>
          e.id === action.payload.id ? { ...e, ...action.payload } : e
        )
      }

    case 'DELETE_ENTITY': {
      const id = action.payload
      return {
        ...state,
        entities: state.entities.filter(e => e.id !== id),
        flows: state.flows.filter(f => f.fromEntityId !== id && f.toEntityId !== id),
        transactions: state.transactions.filter(t => t.entityId !== id)
      }
    }

    case 'ADD_FLOW':
      return { ...state, flows: [...state.flows, action.payload] }

    case 'UPDATE_FLOW':
      return {
        ...state,
        flows: state.flows.map(f =>
          f.id === action.payload.id ? { ...f, ...action.payload } : f
        )
      }

    case 'DELETE_FLOW':
      return { ...state, flows: state.flows.filter(f => f.id !== action.payload) }

    case 'ADD_TRANSACTION':
      return { ...state, transactions: [...state.transactions, action.payload] }

    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) }

    case 'ADD_DOCUMENT':
      return { ...state, documents: [...state.documents, action.payload] }

    case 'DELETE_DOCUMENT':
      return { ...state, documents: state.documents.filter(d => d.id !== action.payload) }

    case 'RESTORE_STATE':
      return { ...action.payload }

    case 'SET_PREV_NETWORTH':
      return { ...state, previousNetWorth: action.payload }

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } }

    default:
      return state
  }
}
