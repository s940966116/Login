/** Star 的品牌標誌：S 方塊加上名稱。所有 Star app 共用同一個樣子。 */
export function BrandLogo() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-lg bg-foreground text-lg font-bold text-background dark:bg-primary dark:text-primary-foreground"
      >
        S
      </div>
      <span className="text-xl font-bold tracking-tight">Star</span>
    </div>
  )
}
