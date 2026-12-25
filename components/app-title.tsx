import Image from "next/image";

// 서비스 이름 앞에 ChriFit 아이콘을 붙여요. 아이콘 크기는 글자 크기를 따라가요.
export function AppTitle() {
  return (
    <span className="inline-flex items-center gap-2">
      <Image
        src="/chrifit-icon.png"
        alt=""
        width={192}
        height={192}
        priority
        // 아이콘 위쪽은 검은색이라 어두운 배경에 묻혀요. 보이는 부분이 글자 가운데에 오게 살짝 올려요
        className="size-[1.4em] -translate-y-[0.12em] rounded-[22%]"
      />
      운동복습핏
    </span>
  );
}
