import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// 우리가 만든 글씨 크기 이름(globals.css)을 알려 줘요.
// 안 알려 주면 text-caption을 '글씨 색'으로 착각해서
// text-primary-foreground 같은 글씨 색을 지워 버려요.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["title", "heading", "item", "body", "caption", "button"] },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
