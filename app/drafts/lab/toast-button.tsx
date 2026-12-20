"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// 토스트는 누를 때 뜨는 알림이라, 브라우저에서 도는 작은 버튼으로 따로 뺐어요.
export function ToastButton() {
  return (
    <Button
      className="h-14 w-full text-button"
      onClick={() => toast.success("✓ 오늘 했어요")}
    >
      오늘 했어요
    </Button>
  );
}
