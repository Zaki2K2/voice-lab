"use client";
import { useCallback } from "react";
import { grade, newCard, type Card } from "./schedule";
import { useSticky, useStore } from "@/lib/state";

export function useReview() {
  const [cards, setCards] = useSticky<Card[]>("review_cards", []);
  const { toast } = useStore();
  const add = useCallback((c: Pick<Card, "id" | "front" | "back" | "from">, msg?: string) => {
    if (cards.some((x) => x.id === c.id)) return;
    setCards([...cards, newCard(c, Date.now())]);
    if (msg) toast(msg);
  }, [cards, setCards, toast]);
  const answer = (id: string, r: "again" | "good") => setCards(cards.map((c) => (c.id === id ? grade(c, r, Date.now()) : c)));
  const has = (id: string) => cards.some((c) => c.id === id);
  return { cards, setCards, add, answer, has };
}
