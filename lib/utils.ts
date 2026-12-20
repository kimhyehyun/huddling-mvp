import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// 우리가 만든 글씨 토큰(globals.css). 크기·줄간격·굵기가 한 번에 들어 있어요.
const TEXT_TOKENS = ["display", "title", "heading", "item", "body", "caption", "button"]

// 클래스를 합칠 때 규칙을 알려 줘요.
// 1) text-caption 같은 이름을 '글씨 색'으로 착각하지 않게 (안 알려 주면 글씨 색이 지워져요)
// 2) 글씨 토큰이 오면 shadcn 기본 크기(text-sm)·굵기(font-medium)·줄간격은 빼요
//    → 버튼 글씨가 design.md 굵기(700)로 나와요
const twMerge = extendTailwindMerge<"text-token">({
  extend: {
    classGroups: {
      "text-token": [{ text: TEXT_TOKENS }],
    },
    conflictingClassGroups: {
      "text-token": ["font-size", "font-weight", "leading"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
