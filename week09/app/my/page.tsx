import ProtectedPage from "../../src/components/protected-page";
import MyPage from "../../src/screens/my-page";

export default function Page() { return <ProtectedPage><MyPage /></ProtectedPage>; }
