import { AuthGuard } from "src/auth/guard";
import Canvas from "src/sections/automation/canvas";

export default function Page() {

  return <AuthGuard><Canvas /></AuthGuard>;
}