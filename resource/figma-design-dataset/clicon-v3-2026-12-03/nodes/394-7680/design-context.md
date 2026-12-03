## Figma reference code

```tsx
const imgTypeRadioStatusActive = `../../assets/da871e611f00cfb3068292b202fdedaa933183d46bb9afa1f05050a48160b9eb.svg`;
const imgDuotoneCheck = `../../assets/5a8764cb8f5b1fec3edcf55e3d15cd262017539771041ffcdb8d633da3a5675f.svg`;
const imgImage7 = `../../assets/d9c3942f9bed1d129cf84bdfaeebf6f93ea8175c1dcd871c77695b0df411333c.png`;
const imgImage8 = `../../assets/f1db419321bf160dad9f629ade29639ff45750be89a29a548bd7f34d95e0070c.png`;
const imgLine13 = `../../assets/0dc3663b9320925503d451ce7b60378dc2a24646971bcdb503f9537dbd112f7c.svg`;
const imgPriceRange = `../../assets/82efcc80cc033c4974b229fc1bf30dfb55e311096efca7624919d04a044606cf.svg`;
const imgShoppingCartSimple = `../../assets/b95ad819fdd10c4f52408ed7d8bd2578d786f36dd9108419cf71684a75ccbaca.svg`;
const imgRegularArrowRight = `../../assets/47698f1bc6ccd2686b3e501504c7e7e2b9082f499b937abf050f030fc7dc36de.svg`;

type FromElementsProps = {
  className?: string;
  status?: "Normal" | "Hover" | "Active";
  type?: "Checkbox" | "Radio";
};

function FromElements({ className, status = "Normal", type = "Checkbox" }: FromElementsProps) {
  const isCheckboxAndActive = type === "Checkbox" && status === "Active";
  const isCheckboxAndHover = type === "Checkbox" && status === "Hover";
  const isRadioAndActive = type === "Radio" && status === "Active";
  const isRadioAndHover = type === "Radio" && status === "Hover";
  const isRadioAndNormal = type === "Radio" && status === "Normal";
  return (
    <div className={className || `relative size-[20px] ${isCheckboxAndActive ? "bg-[#fa8232] rounded-[2px]" : isCheckboxAndHover ? "bg-white border-2 border-[#fa8232] border-solid rounded-[2px]" : isRadioAndActive ? "" : isRadioAndHover ? "bg-white border-2 border-[#fa8232] border-solid rounded-[100px]" : isRadioAndNormal ? "bg-white border border-[#c9cfd2] border-solid rounded-[100px]" : "bg-white border border-[#c9cfd2] border-solid rounded-[2px]"}`} id={isCheckboxAndActive ? "node-391_6966" : isCheckboxAndHover ? "node-391_6968" : isRadioAndActive ? "node-391_6997" : isRadioAndHover ? "node-391_6999" : isRadioAndNormal ? "node-391_7002" : "node-391_6948"}>
      {isRadioAndActive && <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTypeRadioStatusActive} />}
      {isCheckboxAndActive && (
        <div className="absolute left-[3px] size-[14px] top-[3px]" data-node-id="391:6956" data-name="Duotone/Check">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneCheck} />
        </div>
      )}
    </div>
  );
}

export default function Filter() {
  return (
    <div className="content-stretch flex flex-col gap-[24px] items-start relative size-full" data-node-id="394:7680" data-name="Filter">
      <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="394:7015" data-name="Category">
        <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[312px]" data-node-id="391:6929">
          Category
        </p>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="394:7047" data-name="Radio">
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="391:7007" data-name="Category">
            <FromElements className="relative shrink-0 size-[20px]" status="Active" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[284px]" data-node-id="391:6933">
              Electronics Devices
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7011" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7013">{`Computer & Laptop`}</p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7017" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7019">
              Computer Accessories
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7020" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7022">
              SmartPhone
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7023" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7025">
              Headphone
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7026" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7028">
              Mobile Accessories
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7029" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7031">
              Gaming Console
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7032" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7034">{`Camera & Photo`}</p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7035" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7037">{`TV & Homes Appliances`}</p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7038" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7040">{`Watchs & Accessories`}</p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7041" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7043">{`GPS & Navigation`}</p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7044" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7046">
              Warable Technology
            </p>
          </div>
        </div>
      </div>
      <div className="h-0 relative shrink-0 w-[312px]" data-node-id="394:7072">
        <div className="absolute inset-[-1px_0_0_0]">
          <img alt="" className="block max-w-none size-full" src={imgLine13} />
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="394:7073" data-name="Price Range">
        <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[312px]" data-node-id="394:7075">
          Price Range
        </p>
        <div className="h-[12px] relative shrink-0 w-[312px]" data-node-id="394:7108" data-name="Price Range">
          <div className="absolute inset-[-8.33%_0]">
            <img alt="" className="block max-w-none size-full" src={imgPriceRange} />
          </div>
        </div>
        <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="394:7081" data-name="Input Field">
          <div className="bg-white border border-[#e4e7e9] border-solid h-[40px] relative rounded-[3px] shrink-0 w-[150px]" data-node-id="394:7082" data-name="Min Price">
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[24px] left-[11px] text-[#77878f] text-[14px] top-[calc(50%-12px)] whitespace-nowrap" data-node-id="394:7083">
              Min price
            </p>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid h-[40px] relative rounded-[3px] shrink-0 w-[150px]" data-node-id="394:7084" data-name="Max Price">
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[24px] left-[11px] text-[#77878f] text-[14px] top-[calc(50%-12px)] whitespace-nowrap" data-node-id="394:7085">
              Max price
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="394:7109" data-name="Radio">
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7110" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7112">
              All Price
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7113" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7115">
              Under $20
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7116" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7118">
              $25 to $100
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7119" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7121">
              $100 to $300
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7122" data-name="Category">
            <FromElements className="bg-white border-2 border-[#fa8232] border-solid relative rounded-[100px] shrink-0 size-[20px]" status="Hover" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7124">
              $300 to $500
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7125" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7127">
              $500 to $1,000
            </p>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7128" data-name="Category">
            <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" type="Radio" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[284px]" data-node-id="394:7130">
              $1,000 to $10,000
            </p>
          </div>
        </div>
      </div>
      <div className="h-0 relative shrink-0 w-[312px]" data-node-id="394:7174">
        <div className="absolute inset-[-1px_0_0_0]">
          <img alt="" className="block max-w-none size-full" src={imgLine13} />
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="394:7277" data-name="Popular Brands">
        <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[312px]" data-node-id="394:7223">
          popular Brands
        </p>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="394:7241" data-name="CheckBox">
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7233" data-name="Row">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7224" data-name="Checkbox">
              <FromElements className="bg-[#fa8232] relative rounded-[2px] shrink-0 size-[20px]" status="Active" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7226">
                Apple
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7230" data-name="Checkbox">
              <FromElements className="bg-[#fa8232] relative rounded-[2px] shrink-0 size-[20px]" status="Active" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7232">
                Google
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7234" data-name="Row">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7235" data-name="Checkbox">
              <FromElements className="bg-[#fa8232] relative rounded-[2px] shrink-0 size-[20px]" status="Active" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7237">
                Microsoft
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7238" data-name="Checkbox">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[2px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7240">
                Samsung
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7242" data-name="Row">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7243" data-name="Checkbox">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[2px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7245">
                Dell
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7246" data-name="Checkbox">
              <FromElements className="bg-[#fa8232] relative rounded-[2px] shrink-0 size-[20px]" status="Active" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7248">
                HP
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7249" data-name="Row">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7250" data-name="Checkbox">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[2px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7252">
                Symphony
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7253" data-name="Checkbox">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[2px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7255">
                Xiaomi
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7256" data-name="Row">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7257" data-name="Checkbox">
              <FromElements className="bg-white border-2 border-[#fa8232] border-solid relative rounded-[2px] shrink-0 size-[20px]" status="Hover" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7259">
                Sony
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7260" data-name="Checkbox">
              <FromElements className="bg-[#fa8232] relative rounded-[2px] shrink-0 size-[20px]" status="Active" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7262">
                Panasonic
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7263" data-name="Row">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7264" data-name="Checkbox">
              <FromElements className="bg-[#fa8232] relative rounded-[2px] shrink-0 size-[20px]" status="Active" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7266">
                LG
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7267" data-name="Checkbox">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[2px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7269">
                Intel
              </p>
            </div>
          </div>
          <div className="content-stretch flex items-start relative shrink-0" data-node-id="394:7270" data-name="Row">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7271" data-name="Checkbox">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[2px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[124px]" data-node-id="394:7273">
                One Plus
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="h-0 relative shrink-0 w-[312px]" data-node-id="394:7336">
        <div className="absolute inset-[-1px_0_0_0]">
          <img alt="" className="block max-w-none size-full" src={imgLine13} />
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="394:7476" data-name="Popular Tag">
        <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[312px]" data-node-id="394:7477">
          Popular Tag
        </p>
        <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="394:7478" data-name="Tag">
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7479" data-name="Row">
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7480" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7480;389:2385">
                Game
              </p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7481" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7481;389:2385">
                iPhone
              </p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7482" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7482;389:2385">
                TV
              </p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7483" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7483;389:2385">
                Asus Laptops
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7484" data-name="Row">
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7485" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7485;389:2385">{`Macbook `}</p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7486" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7486;389:2385">
                SSD
              </p>
            </div>
            <div className="bg-[#fff3eb] border border-[#fa8232] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7487" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#fa8232] text-[14px] whitespace-nowrap" data-node-id="I394:7487;389:2387">{`Graphics Card `}</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7488" data-name="Row">
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7489" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7489;389:2385">{`Power Bank `}</p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7490" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7490;389:2385">
                Smart TV
              </p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7491" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7491;389:2385">
                Speaker
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:7492" data-name="Row">
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7493" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7493;389:2385">
                Tablet
              </p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7494" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7494;389:2385">
                Microwave
              </p>
            </div>
            <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="394:7495" data-name="Tag">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7495;389:2385">
                Samsung
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white border-4 border-[#ffe7d6] border-solid content-stretch flex flex-col gap-[24px] items-center justify-center p-[32px] relative rounded-[4px] shrink-0" data-node-id="394:7551" data-name="Banner">
        <div className="relative shrink-0 size-[180px]" data-node-id="I394:7551;394:7642" data-name="image 7">
          <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage7} />
        </div>
        <div className="content-stretch flex flex-col items-center justify-center relative shrink-0" data-node-id="I394:7551;394:7587" data-name="Content">
          <div className="content-stretch flex flex-col gap-[16px] items-center justify-center relative shrink-0" data-node-id="I394:7551;394:7589" data-name="Content">
            <div className="content-stretch flex flex-col gap-[8px] items-center justify-center relative shrink-0" data-node-id="I394:7551;394:7590" data-name="Info">
              <div className="h-[51px] relative shrink-0 w-[132px]" data-node-id="I394:7551;394:7663" data-name="image 8">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage8} />
              </div>
              <div className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[0] relative shrink-0 text-[#191c1f] text-[24px] text-center w-[248px] whitespace-pre-wrap" data-node-id="I394:7551;394:7591">
                <p className="leading-[32px] mb-0">{`Heavy on Features. `}</p>
                <p className="leading-[32px]">Light on Price.</p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I394:7551;394:7593" data-name="Prices">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I394:7551;394:7594">
                Only for:
              </p>
              <div className="bg-[#f3de6d] content-stretch flex items-start px-[12px] py-[6px] relative rounded-[3px] shrink-0" data-node-id="I394:7551;394:7595" data-name="Prices">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] text-center whitespace-nowrap" data-node-id="I394:7551;394:7596">
                  $299 USD
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I394:7551;478:18703" data-name="Button">
          <div className="bg-[#fa8232] content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0 w-[248px]" data-node-id="I394:7551;394:7597" data-name="Button">
            <div className="relative shrink-0 size-[20px]" data-node-id="I394:7551;394:7597;289:797" data-name="ShoppingCartSimple">
              <div className="absolute inset-[0_0_0_-0.63%]">
                <img alt="" className="block max-w-none size-full" src={imgShoppingCartSimple} />
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I394:7551;394:7597;289:798">
              Add to Cart
            </p>
          </div>
          <div className="border-2 border-[#fa8232] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0 w-[248px]" data-node-id="I394:7551;478:18649" data-name="Button">
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I394:7551;478:18649;289:822">
              View Details
            </p>
            <div className="relative shrink-0 size-[20px]" data-node-id="I394:7551;478:18649;289:823" data-name="Regular/ArrowRight">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```



## Figma context notes

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

These styles are contained in the design: Gray/900: #191C1F, Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/00: #FFFFFF, Primary/500: #FA8232, Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/200: #C9CFD2, Gray/700: #475156, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/100: #E4E7E9, Gray/500: #77878F, Primary/50: #FFF3EB, Heading/03: Font(family: "Public Sans", style: SemiBold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0), Body/Medium/600: Font(family: "Public Sans", style: SemiBold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0), Warning/300: #F3DE6D, Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Primary/100: #FFE7D6.
