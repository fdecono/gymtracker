import { useState, useEffect } from "react";
import { getDB, Plan } from "@/lib/db";
import { useSyncQueue } from "./useSyncQueue";

export function usePlans(userId: string = "demo-user") {
  const { addToQueue } = useSyncQueue();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadPlans();
  }, [userId]);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const db = await getDB();
      const allPlans = await db.getAllFromIndex("plans", "by-user", userId);

      // Sort by created date descending
      allPlans.sort((a, b) => b.createdAt - a.createdAt);

      setPlans(allPlans);
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error("Failed to load plans:", err);
    } finally {
      setLoading(false);
    }
  };

  const savePlan = async (plan: Omit<Plan, "id" | "createdAt" | "updatedAt">) => {
    try {
      const db = await getDB();
      const id = `plan-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const now = Date.now();

      const fullPlan: Plan = {
        ...plan,
        id,
        createdAt: now,
        updatedAt: now,
      };

      await db.add("plans", fullPlan);

      // Add to sync queue
      await addToQueue("create", "plan", id, fullPlan);

      await loadPlans();

      return fullPlan;
    } catch (err) {
      setError(err as Error);
      console.error("Failed to save plan:", err);
      throw err;
    }
  };

  const updatePlan = async (id: string, updates: Partial<Plan>) => {
    try {
      const db = await getDB();
      const plan = await db.get("plans", id);

      if (!plan) {
        throw new Error(`Plan ${id} not found`);
      }

      const updated = { ...plan, ...updates, updatedAt: Date.now() };
      await db.put("plans", updated);

      // Add to sync queue
      await addToQueue("update", "plan", id, updated);

      await loadPlans();

      return updated;
    } catch (err) {
      setError(err as Error);
      console.error("Failed to update plan:", err);
      throw err;
    }
  };

  const deletePlan = async (id: string) => {
    try {
      const db = await getDB();
      const plan = await db.get("plans", id);

      await db.delete("plans", id);

      // Add to sync queue
      if (plan) {
        await addToQueue("delete", "plan", id, { id });
      }

      await loadPlans();
    } catch (err) {
      setError(err as Error);
      console.error("Failed to delete plan:", err);
      throw err;
    }
  };

  const getActivePlans = () => {
    return plans.filter((p) => p.isActive);
  };

  return {
    plans,
    activePlans: getActivePlans(),
    loading,
    error,
    savePlan,
    updatePlan,
    deletePlan,
    refresh: loadPlans,
  };
}
