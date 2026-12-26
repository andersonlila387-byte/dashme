import Link from "next/link";
import { Narrow } from "@/components/shell";
export default function NotFound() { return <Narrow title="This page isn't available" lead="The link may be mistyped, or its owner may have hidden it."><Link className="btn" href="/">Go to the start</Link></Narrow>; }
