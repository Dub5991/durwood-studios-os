import { iso } from "./calculations.js";

export const reducer = (state, action) => {
  switch (action.type) {

    case "ADD_ENTITY":
      return { ...state, entities: [...state.entities, action.payload] };

    case "UPDATE_ENTITY":
      return {
        ...state,
        entities: state.entities.map((e) =>
          e.id === action.payload.id ? { ...e, ...action.payload } : e
        ),
      };

    case "DELETE_ENTITY":
      return {
        ...state,
        entities:     state.entities.filter((e) => e.id !== action.payload),
        flows:        state.flows.filter((f) => f.fromEntityId !== action.payload && f.toEntityId !== action.payload),
        transactions: state.transactions.filter((t) => t.entityId !== action.payload),
      };

    case "ADD_FLOW":
      return { ...state, flows: [...state.flows, action.payload] };

    case "UPDATE_FLOW":
      return {
        ...state,
        flows: state.flows.map((f) =>
          f.id === action.payload.id ? { ...f, ...action.payload } : f
        ),
      };

    case "DELETE_FLOW":
      return { ...state, flows: state.flows.filter((f) => f.id !== action.payload) };

    case "ADD_TRANSACTION":
      return { ...state, transactions: [action.payload, ...state.transactions] };

    case "SET_PREV_NETWORTH":
      return { ...state, previousNetWorth: action.payload };

    case "RESTORE_STATE":
      return { ...action.payload, lastSaved: iso() };

    default:
      return state;
  }
};
