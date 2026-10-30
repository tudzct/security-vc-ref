type ScreenHeaderProps = {
  className?: string;
  description?: string;
  showDescription?: boolean;
  title?: string;
};

function ScreenHeader({ className, description = "Screen Description comes in here", showDescription = true, title = "Screen Title" }: ScreenHeaderProps) {
  return (
    <div className={className || "border-[#eff0fa] border-l-2 border-solid content-stretch flex flex-col items-start pl-[24px] relative w-[390px]"} data-node-id="6012:42466" data-name="Screen Header">
      <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic relative shrink-0 w-full" data-node-id="6012:42461" data-name="Unit">
        <p className="font-['Inter'] font-semibold leading-[32px] relative shrink-0 text-[#eff0fa] text-[24px] w-full" data-node-id="6012:42462">
          {title}
        </p>
        {showDescription && (
          <p className="font-['Inter'] font-normal whitespace-pre-line leading-[24px] relative shrink-0 text-[#c5c6d0] text-[16px] tracking-[0.5px] w-full" data-node-id="6012:42463">
            {description.replaceAll('\u2028', '\n')}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Snapshot65() {
  return <ScreenHeader className="border-[#eff0fa] border-l-2 border-solid content-stretch flex flex-col items-start pl-[24px] relative size-full" description="When there’s only a viewer, but no broadcaster or on-stage has joined yet, a.k.a Stream has not started, their’s an empty state. When stream starts, a player is shown." title="Viewer POV" />;
}
