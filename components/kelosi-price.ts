import data from "./kelosi.json";
export const area = data.house + data.terrace;
export const total = area * data.rate;
export { data };
