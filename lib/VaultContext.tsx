import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import {
  getPlaybooks, getPurchasedIds, purchasePlaybook as storePurchase,
  getCredits, spendCredits, setCredits, getUserPlaybooks, saveUserPlaybook,
  getIsMember, setIsMember as storeSetMember,
  getFreeUnlocks, setFreeUnlocks as storeSetFreeUnlocks,
  getNotifications, addNotification, markNotificationRead,
  getPurchaseHistory, addPurchaseRecord, refundPurchase as storeRefund,
  lockCommitment as storeLockCommitment, addCommitmentWindow,
  getTrustScore, updateTrustScore,
  type Playbook, type UserPlaybook, type VaultNotification,
  type TrustScore, type PurchaseRecord,
} from './store';

interface VaultContextValue {
  playbooks: Playbook[];
  purchasedIds: string[];
  credits: number;
  isMember: boolean;
  freeUnlocks: number;
  userPlaybooks: UserPlaybook[];
  isLoading: boolean;
  isAuthenticated: boolean;
  setAuthenticated: (v: boolean) => void;
  purchasePlaybook: (id: string, price: number) => Promise<boolean>;
  createPlaybook: (pb: Omit<UserPlaybook, 'id' | 'earnings' | 'salesCount' | 'createdAt'>) => Promise<void>;
  becomeMember: () => Promise<void>;
  refreshData: () => Promise<void>;
  notifications: VaultNotification[];
  dismissNotification: (id: string) => Promise<void>;
  trustScore: TrustScore;
  purchaseHistory: PurchaseRecord[];
  refundPlaybook: (playbookId: string) => Promise<boolean>;
  lockPurchase: (playbookId: string) => Promise<void>;
  startCommitmentWindow: (playbookId: string) => Promise<void>;
  isRefundable: (playbookId: string) => boolean;
  isSuspended: boolean;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [credits, setCredits] = useState(100);
  const [isMember, setIsMember] = useState(false);
  const [freeUnlocks, setFreeUnlocks] = useState(0);
  const [userPlaybooks, setUserPlaybooks] = useState<UserPlaybook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setAuthenticated] = useState(false);
  const [notifications, setNotifications] = useState<VaultNotification[]>([]);
  const [trustScore, setTrustScore] = useState<TrustScore>({ totalPurchases: 0, totalRefunds: 0, ratio: 0, flagged: false, suspended: false, lastUpdated: new Date().toISOString() });
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseRecord[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [pbs, pids, creds, member, unlocks, upbs, notifs, history, score] = await Promise.all([
        getPlaybooks(),
        getPurchasedIds(),
        getCredits(),
        getIsMember(),
        getFreeUnlocks(),
        getUserPlaybooks(),
        getNotifications(),
        getPurchaseHistory(),
        getTrustScore(),
      ]);
      setPlaybooks(pbs);
      setPurchasedIds(pids);
      setCredits(creds);
      setIsMember(member);
      setFreeUnlocks(unlocks);
      setUserPlaybooks(upbs);
      setNotifications(notifs);
      setPurchaseHistory(history);
      setTrustScore(score);
    } catch (e) {
      console.error('Failed to load vault data', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handlePurchase = useCallback(async (id: string, price: number): Promise<boolean> => {
    if (isMember && freeUnlocks > 0) {
      await storeSetFreeUnlocks(freeUnlocks - 1);
      setFreeUnlocks(f => f - 1);
    } else {
      const success = await spendCredits(price);
      if (!success) return false;
      setCredits(c => c - price);
    }
    await storePurchase(id);
    await addPurchaseRecord(id, price);
    const updatedHistory = await getPurchaseHistory();
    setPurchaseHistory(updatedHistory);
    setPurchasedIds(prev => [...prev, id]);
    return true;
  }, [isMember, freeUnlocks]);

  const handleCreatePlaybook = useCallback(async (pb: Omit<UserPlaybook, 'id' | 'earnings' | 'salesCount' | 'createdAt'>) => {
    const newPb: UserPlaybook = {
      ...pb,
      id: 'upb_' + Date.now().toString() + Math.random().toString(36).substr(2, 9),
      earnings: 0,
      salesCount: 0,
      createdAt: new Date().toISOString(),
    };
    await saveUserPlaybook(newPb);
    setUserPlaybooks(prev => [...prev, newPb]);
  }, []);

  const handleDismissNotification = useCallback(async (id: string) => {
    await markNotificationRead(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const handleBecomeMember = useCallback(async () => {
    await storeSetMember(true);
    await storeSetFreeUnlocks(5);
    setIsMember(true);
    setFreeUnlocks(5);
  }, []);

  const handleRefund = useCallback(async (playbookId: string): Promise<boolean> => {
    const success = await storeRefund(playbookId);
    if (!success) return false;
    const [newCredits, newPurchased, newHistory] = await Promise.all([
      getCredits(),
      getPurchasedIds(),
      getPurchaseHistory(),
    ]);
    setCredits(newCredits);
    setPurchasedIds(newPurchased);
    setPurchaseHistory(newHistory);
    const score = await updateTrustScore();
    setTrustScore(score);
    return true;
  }, []);

  const handleLockPurchase = useCallback(async (playbookId: string) => {
    await storeLockCommitment(playbookId);
    const updatedHistory = await getPurchaseHistory();
    setPurchaseHistory(updatedHistory);
  }, []);

  const handleStartCommitmentWindow = useCallback(async (playbookId: string) => {
    await addCommitmentWindow(playbookId);
  }, []);

  const checkRefundable = useCallback((playbookId: string): boolean => {
    const record = purchaseHistory.find(r => r.playbookId === playbookId && !r.refunded);
    if (!record) return false;
    return !record.commitmentLocked;
  }, [purchaseHistory]);

  const value = useMemo(() => ({
    playbooks,
    purchasedIds,
    credits,
    isMember,
    freeUnlocks,
    userPlaybooks,
    isLoading,
    isAuthenticated,
    setAuthenticated,
    purchasePlaybook: handlePurchase,
    createPlaybook: handleCreatePlaybook,
    becomeMember: handleBecomeMember,
    refreshData: loadData,
    notifications,
    dismissNotification: handleDismissNotification,
    trustScore,
    purchaseHistory,
    refundPlaybook: handleRefund,
    lockPurchase: handleLockPurchase,
    startCommitmentWindow: handleStartCommitmentWindow,
    isRefundable: checkRefundable,
    isSuspended: trustScore.suspended,
  }), [playbooks, purchasedIds, credits, isMember, freeUnlocks, userPlaybooks, isLoading, isAuthenticated, handlePurchase, handleCreatePlaybook, handleBecomeMember, loadData, notifications, handleDismissNotification, trustScore, purchaseHistory, handleRefund, handleLockPurchase, handleStartCommitmentWindow, checkRefundable]);

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
}
