import { Link } from "react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "./ui/button";
import Mascot from "./Mascot";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[68dvh] max-w-lg flex-col items-center justify-center px-5 py-12 text-center">
      <div
        aria-hidden
        className="relative mb-6 flex w-full items-center justify-center gap-1 rounded-[50%] bg-radial from-primary/15 to-transparent text-[clamp(6rem,17vw,10rem)] leading-none font-black text-primary"
      >
        4
        <div className="lost-mascot relative w-[32%]">
          <Mascot place={3} className="relative w-full" />
          <span className="absolute -top-6 right-0 rotate-12 text-4xl text-amber-500">
            ?
          </span>
        </div>
        4
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight">Page not found</h1>
      <p className="my-4 text-muted-foreground">
        Even our fox lost the trail. Check the link or pick a new problem to
        practice.
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft />
            Home
          </Link>
        </Button>
        <Button asChild>
          <Link to="/problems">
            <BookOpen />
            Browse problems
          </Link>
        </Button>
      </div>
    </section>
  );
}
