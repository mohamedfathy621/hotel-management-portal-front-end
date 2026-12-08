import CommonSuccessScreen from "../common-components/common-success-screen";
import { strings } from "../string";

function NotFoundPage() {
  return (
    <div className="grid min-h-screen">
      <CommonSuccessScreen
        successText={strings.pageNotFound.en}
        redirectText={strings.backHome.en}
        redirectUrl="/"
      />
    </div>
  );
}
export default NotFoundPage;
