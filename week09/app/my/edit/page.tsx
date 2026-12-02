import ProtectedPage from "../../../src/components/protected-page";
import MyPageEdit from "../../../src/screens/my-page-edit";

export default function Page() { return <ProtectedPage><MyPageEdit /></ProtectedPage>; }
