import { data } from "react-router";
export { default } from "~/components/NotFound";

export function loader() {
  return data(null, { status: 404 });
}
