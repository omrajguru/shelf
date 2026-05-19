import { Container } from "@/components/ui/Container";
import { DumpBox } from "@/components/shelf/DumpBox";
import { EntryList } from "@/components/shelf/EntryList";

export default function HomePage() {
  return (
    <>
      <div
        className="fixed inset-0 -z-10 h-full w-full bg-[radial-gradient(#333_1px,transparent_1px)] [background-size:24px_24px] opacity-50"
        aria-hidden="true"
      />

      <Container className="py-10 md:py-16">
        <header className="mb-10 md:mb-14 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            your shelf
          </h1>
          <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-xl mx-auto">
            put anything here. your AI client pulls from it via MCP.
          </p>
        </header>

        <div className="space-y-5">
          <DumpBox />
          <EntryList />
        </div>
      </Container>
    </>
  );
}
