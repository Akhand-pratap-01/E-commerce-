// Address fields shared by checkout and account pages.
import { fieldTemplate } from "../ui.js";

const ADDRESS_FIELDS = [
  { name: "fullName", label: "Full name", autocomplete: "name" },
  { name: "phone", label: "Mobile number", type: "tel", autocomplete: "tel-national" },
  { name: "street", label: "House no. and street", autocomplete: "street-address" },
  { name: "city", label: "City", autocomplete: "address-level2" },
  { name: "state", label: "State", autocomplete: "address-level1" },
  { name: "pincode", label: "PIN code", autocomplete: "postal-code" },
];

export function addressFieldsTemplate(address = {}) {
  return ADDRESS_FIELDS.map((field) => fieldTemplate({ ...field, value: address[field.name] || "" })).join("");
}

export function readAddress(form) {
  return Object.fromEntries(ADDRESS_FIELDS.map(({ name }) => [name, form.elements[name].value.trim()]));
}
