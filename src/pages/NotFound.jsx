import { Link } from "react-router-dom";
import { PageHero } from "../components/ui.jsx";

export default function NotFound() {
  return (
    <>
      <PageHero title="ไม่พบหน้าที่ต้องการ" />
      <section className="band"><div className="wrap"><p>ไม่พบข้อมูล <Link to="/" className="text-p2 underline">กลับหน้าแรก</Link></p></div></section>
    </>
  );
}
