"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { searchTasks } from "@/app/(app)/dashboard/actions";

type SearchResult = Awaited<ReturnType<typeof searchTasks>>;

export function GlobalSearch({ teamId }: { teamId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    searchTasks(teamId, debouncedQuery).then((data) => {
      setResults(data);
      setIsSearching(false);
    });
  }, [debouncedQuery, teamId]);

  function handleSelect(projectId: string) {
    setOpen(false);
    setQuery("");
    router.push(`/projects/${projectId}`);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
      >
        <Search className="size-4" />
        Search tasks...
        <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 text-xs">
          ⌘K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Search tasks by title..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {isSearching && (
            <div className="p-4 text-sm text-muted-foreground">
              Searching...
            </div>
          )}
          {!isSearching && debouncedQuery && results.length === 0 && (
            <CommandEmpty>No tasks found.</CommandEmpty>
          )}
          {results.length > 0 && (
            <CommandGroup heading="Tasks">
              {results.map((task) => (
                <CommandItem
                  key={task.id}
                  value={task.id}
                  onSelect={() => handleSelect(task.project_id)}
                >
                  <div>
                    <p>{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {task.projects?.name}
                    </p>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
