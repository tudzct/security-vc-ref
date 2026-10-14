import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { BankAccount } from '../../api/accounts';
import imgSearch from '../../assets/accounts/9888aa7c0b223b1c66a7495dadfbc75a3f7e9a5aab59c49dc1c9686bdb8bb2f6.svg';
import imgMastercardLogo1 from '../../assets/accounts/c7dbf3c5f80fa8ef495cc7d4a75254b79fde91758df2b5079d886d332cc03ad9.png';
import imgVisaLogo1 from '../../assets/accounts/f031699e851e3f8fad78ec2aa53ecaa916d0191df5d29096e020ef9dda5c8b9c.png';
import imgImage from '../../assets/accounts/11f1d0d466ecf28364b7ed1f4a934d0a8f4b54c096966b9c84cdd34e57df0fe1.png';
import imgChevronRight from '../../assets/accounts/4417390a47dfa0cade5d6bfc6a8a187bcabac9242c1fc524ce28b1cf7357da67.svg';
import imgChevronsRight from '../../assets/accounts/c80d8dba127828568fbf27e62c7987e40d7db18638601b5d1f52674a79c46502.svg';
import imgClarityNotificationSolidBadged from '../../assets/accounts/047c8b4877fb396ea5d2f67bfb62ec676fcc1dc5f70af6b17a4a5be36dc20b2f.svg';
import imgMenuOverview from '../../assets/accounts/0fa8a3e5fa1c9938855ccf2c06b9fbd4358abc947d91f43eb15d00499ef86676.svg';
import imgWallet from '../../assets/accounts/770d1071cb41e0497f28ff9b68fc10560bc5c8bee3292e3facb3f6fa884c7330.svg';
import imgTransaction from '../../assets/accounts/196148b4f7f85b838bbeb503a648df00b710a06014e46753d3a202f68986fff9.svg';
import imgBill from '../../assets/accounts/f4d81f00226c061da6e132978f4bc08749049dbcc5acb20aac2bff11a1b40045.svg';
import imgGroup from '../../assets/accounts/ac65a8241d3c5e56d6d598c64510f6c0e9463bdccd6e19f09d4a1e277048c5ba.svg';
import imgGoal from '../../assets/accounts/fa4544ddd18fa692c4b53eee145b1c10323b9b58470b41e8eaf23ff8162d56f0.svg';
import imgMenuSettings from '../../assets/accounts/78a004721cfe6674fd707999793f7033f336985bc101510f32d274e1b51302a2.svg';
import imgLogout from '../../assets/accounts/c690ae811c470d066d09b8e568d175e934a4c2f04a491f1f8b78e500f29d483c.svg';
import imgIcon from '../../assets/accounts/6dc81638c4dc26974ff2d1bff954a1384d188f85298f626452a7a49ba1d39f77.svg';

function Search({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="54:2473" data-name="search">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSearch} />
    </div>
  );
}

function Mastercard({ className }: { className?: string }) {
  return (
    <div className={className || "h-[32px] overflow-clip relative w-[48px]"} data-node-id="408:5979" data-name="Mastercard">
      <div className="absolute h-[24px] left-[3px] top-[4px] w-[43px]" data-node-id="408:5989" data-name="Mastercard-Logo 1">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgMastercardLogo1} />
      </div>
    </div>
  );
}

export function AccountBalances({ accounts, isLoading, error, onDelete }: { accounts: BankAccount[]; isLoading: boolean; error: string | null; onDelete: (account: BankAccount) => void }) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="accounts-screen bg-[#f4f5f7] relative min-h-[1024px] w-[1440px]" data-node-id="66:5320" data-name="105. Balances">
      <div className="absolute content-stretch flex flex-col gap-[16px] items-start left-[304px] top-[104px]" data-node-id="410:5547" data-name="Balances">
        <p className="[word-break:break-word] font-[Inter] font-normal leading-[32px] not-italic relative shrink-0 text-[#878787] text-[22px] whitespace-nowrap" data-node-id="66:5347">
          Balances
        </p>
        <div data-node-id="410:5546" data-name="Account Type" className="grid grid-cols-3 gap-x-[24px] gap-y-[32px]">
          {isLoading ? <p role="status" className="col-span-3 p-6">Loading accounts…</p> : error ? <p role="alert" className="col-span-3 p-6">{error}</p> : <>
            {accounts.length === 0 && <p className="col-span-3">You haven't linked any accounts. Please add an account,</p>}
            <div className="contents" data-node-id="410:5398" data-name="Top line">{accounts.slice(0, 3).map((account, index) => <AccountCard key={account.id} account={account} index={index} onDelete={onDelete} />)}</div>
            <div className="contents" data-node-id="410:5515" data-name="Bottom line">{accounts.slice(3).map((account, index) => <AccountCard key={account.id} account={account} index={index + 3} onDelete={onDelete} />)}
<div className="bg-white content-stretch drop-shadow-[0px_20px_12.5px_rgba(76,103,100,0.1)] flex flex-col items-center justify-center pb-[88px] pt-[100px] px-[24px] relative rounded-[8px] shrink-0 w-[352px]" data-node-id="410:5516" data-name="Add Account">
              <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="410:5517" data-name="Button">
                <button type="button" onClick={() => navigate('/accounts/new')} className="bg-[#299d91] content-stretch flex items-center px-[32px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="410:5539" data-name="Button Big">
                  <p className="[word-break:break-word] capitalize font-[Inter] font-bold leading-[24px] not-italic relative shrink-0 text-[16px] text-center text-white w-[144px]" data-node-id="I410:5539;410:5535">
                    Add accounts
                  </p>
                </button>
                <div className="content-stretch flex items-start px-[24px] py-[12px] relative shrink-0" data-node-id="410:5545">
                  <p className="[word-break:break-word] font-[Inter] font-medium leading-[24px] not-italic relative shrink-0 text-[#9f9f9f] text-[16px] text-center w-[160px]" data-node-id="410:5530">
                    Edit Accounts
                  </p>
                </div>
              </div>
            </div></div></>}
        </div>
      </div>
      <div className="absolute border-[#e8e8e8] border-b border-solid content-stretch flex items-center justify-between left-[280px] pl-[24px] pr-[32px] py-[20px] top-0 w-[1160px]" data-node-id="411:6111" data-name="Header">
        <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I411:6111;411:6047" data-name="Header">
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I411:6111;411:6049" data-name="Date">
            <div className="relative shrink-0 size-[24px]" data-node-id="I411:6111;411:6050" data-name="chevrons-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronsRight} />
            </div>
            <p className="[word-break:break-word] font-[Inter] font-normal leading-[20px] not-italic relative shrink-0 text-[#9f9f9f] text-[14px] whitespace-nowrap" data-node-id="I411:6111;411:6053">
              May 19, 2023
            </p>
          </div>
        </div>
        <div className="content-stretch flex gap-[40px] items-center relative shrink-0" data-node-id="I411:6111;411:6054" data-name="Search">
          <div className="content-stretch flex items-center relative shrink-0" data-node-id="I411:6111;411:6055" data-name="Notification icon">
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I411:6111;411:6055;2:622">
              <div className="col-1 ml-0 mt-0 relative row-1 size-[24px]" data-node-id="I411:6111;411:6055;2:623" data-name="clarity:notification-solid-badged">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgClarityNotificationSolidBadged} />
              </div>
            </div>
          </div>
          <div className="bg-white content-stretch drop-shadow-[0px_26px_13px_rgba(106,22,58,0.04)] flex gap-[170px] items-start pl-[32px] pr-[24px] py-[12px] relative rounded-[12px] shrink-0" data-node-id="I411:6111;411:6056" data-name="Search">
            <p className="[word-break:break-word] font-[Inter] font-normal leading-[24px] not-italic relative shrink-0 text-[#9f9f9f] text-[16px] w-[102px]" data-node-id="I411:6111;411:6056;404:5259">
              Search here
            </p>
            <Search className="relative shrink-0 size-[24px]" />
          </div>
        </div>
      </div>
      <div className="absolute bg-[#191919] content-stretch flex flex-col gap-[228px] items-start left-0 px-[28px] py-[48px] top-0" data-node-id="413:7727" data-name="Nav bar">
        <div className="content-stretch flex flex-col gap-[40px] items-start relative shrink-0" data-node-id="I413:7727;411:6376" data-name="Logo & Menu">
          <a className="[word-break:break-word] block cursor-pointer font-[Poppins] leading-[0] not-italic relative shrink-0 text-[0px] text-center text-white tracking-[1.92px] w-[224px]" data-node-id="I413:7727;411:6377">
            <p className="text-[24px]">
              <span className="font-[Poppins] leading-[32px]">FINE</span>
              <span className="font-[Poppins] leading-[32px]">bank.</span>
              <span className="font-[Poppins] leading-[32px]">IO</span>
            </p>
          </a>
          <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="I413:7727;411:6378" data-name="Menu">
            <a className="content-stretch cursor-pointer flex gap-[12px] items-center px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6379" data-name="Menu">
              <div className="relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6379;2:118" data-name="Menu/Overview">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMenuOverview} />
              </div>
              <p className="[word-break:break-word] font-[Inter] font-normal h-[24px] leading-[24px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.7)] text-left w-[156px]" data-node-id="I413:7727;411:6379;2:119">
                Overview
              </p>
            </a>
            <div className="bg-[#299d91] content-stretch flex gap-[12px] items-center px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6380" data-name="Menu">
              <div className="relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6380;12:351" data-name="wallet">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgWallet} />
              </div>
              <p className="[word-break:break-word] font-[Inter] font-semibold h-[24px] leading-[24px] not-italic relative shrink-0 text-[16px] text-white w-[156px]" data-node-id="I413:7727;411:6380;2:125">
                Balances
              </p>
            </div>
            <a href="/transactions" className="content-stretch cursor-pointer flex gap-[12px] items-center px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6381" data-name="Menu">
              <div className="relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6381;12:383" data-name="Transaction">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTransaction} />
              </div>
              <p className="[word-break:break-word] font-[Inter] font-normal h-[24px] leading-[24px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.7)] text-left w-[156px]" data-node-id="I413:7727;411:6381;2:139">
                Transactions
              </p>
            </a>
            <a className="content-stretch cursor-pointer flex gap-[12px] items-center px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6382" data-name="Menu">
              <div className="relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6382;12:388" data-name="Bill">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBill} />
              </div>
              <p className="[word-break:break-word] font-[Inter] font-normal h-[24px] leading-[24px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.7)] text-left w-[156px]" data-node-id="I413:7727;411:6382;2:149">
                Bills
              </p>
            </a>
            <a className="content-stretch cursor-pointer flex gap-[12px] items-center px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6383" data-name="Menu">
              <div className="overflow-clip relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6383;12:390" data-name="Expencces">
                <div className="absolute inset-[14.58%_10.42%]" data-node-id="I413:7727;411:6383;12:390;12:358" data-name="Group">
                  <div className="absolute inset-[-5.88%_-5.26%]">
                    <img alt="" className="block max-w-none size-full" src={imgGroup} />
                  </div>
                </div>
              </div>
              <div className="[word-break:break-word] font-[Inter] font-normal h-[24px] leading-[0] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.7)] text-left w-[156px]" data-node-id="I413:7727;411:6383;2:159">
                <p className="leading-[24px] mb-0">Expenses</p>
                <p className="leading-[24px]">{'\u200b'}</p>
              </div>
            </a>
            <a className="content-stretch cursor-pointer flex gap-[12px] items-center px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6384" data-name="Menu">
              <div className="relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6384;12:396" data-name="Goal">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGoal} />
              </div>
              <p className="[word-break:break-word] font-[Inter] font-normal h-[24px] leading-[24px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.7)] text-left w-[156px]" data-node-id="I413:7727;411:6384;2:169">
                Goals
              </p>
            </a>
            <a className="content-stretch cursor-pointer flex gap-[12px] items-center px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6385" data-name="Menu">
              <div className="relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6385;12:402" data-name="Menu/Settings">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMenuSettings} />
              </div>
              <p className="[word-break:break-word] font-[Inter] font-normal h-[24px] leading-[24px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.7)] text-left w-[156px]" data-node-id="I413:7727;411:6385;2:179">
                Settings
              </p>
            </a>
          </div>
        </div>
        <div className="content-stretch cursor-pointer flex flex-col gap-[44px] items-start relative shrink-0" data-node-id="I413:7727;411:6386" data-name="Footer">
          <a role="button" tabIndex={0} onClick={() => { signOut(); navigate('/login'); }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { signOut(); navigate('/login'); } }} className="bg-[rgba(255,255,255,0.08)] content-stretch flex gap-[12px] items-center opacity-75 px-[16px] py-[12px] relative rounded-[4px] shrink-0" data-node-id="I413:7727;411:6387" data-name="Logout Button">
            <div className="content-stretch flex items-center relative shrink-0 size-[24px]" data-node-id="I413:7727;411:6387;13:631" data-name="Icon">
              <div className="relative shrink-0 size-[20px]" data-node-id="I413:7727;411:6387;13:631;13:626" data-name="Logout">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLogout} />
              </div>
            </div>
            <p className="[word-break:break-word] font-[Inter] font-semibold h-[24px] leading-[24px] not-italic relative shrink-0 text-[16px] text-left text-white w-[156px]" data-node-id="I413:7727;411:6387;13:638">
              Logout
            </p>
          </a>
          <a className="border-[rgba(255,255,255,0.08)] border-solid border-t content-stretch flex gap-[32px] items-center py-[32px] relative shrink-0" data-node-id="I413:7727;411:6388" data-name="Profile">
            <div className="content-stretch flex gap-[16px] items-center relative shrink-0" data-node-id="I413:7727;411:6388;403:5380" data-name="Name & Picture">
              <div className="relative shrink-0 size-[32px]" data-node-id="I413:7727;411:6388;403:5381" data-name="Image">
                <img alt="" className="absolute block inset-0 max-w-none size-full" height="32" src={imgImage} width="32" />
              </div>
              <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic relative shrink-0 text-left" data-node-id="I413:7727;411:6388;403:5382" data-name="Name">
                <p className="font-[Inter] font-semibold leading-[24px] relative shrink-0 text-[16px] text-white w-[140px]" data-node-id="I413:7727;411:6388;403:5383">
                  {session?.user.fullName ?? 'Application user'}
                </p>
                <p className="font-[Inter] font-normal leading-[16px] relative shrink-0 text-[12px] text-[rgba(255,255,255,0.7)] whitespace-nowrap" data-node-id="I413:7727;411:6388;403:5384">
                  View profile
                </p>
              </div>
            </div>
            <div className="h-[20px] relative shrink-0 w-[4px]" data-node-id="I413:7727;411:6388;403:5385" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}

function AccountCard({ account, index, onDelete }: { account: BankAccount; index: number; onDelete: (account: BankAccount) => void }) {
  switch (index % 5) {
    case 0: return (<div className="bg-white content-stretch drop-shadow-[0px_20px_12.5px_rgba(76,103,100,0.1)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[8px] shrink-0" data-node-id="410:5376" data-name="Account Type">
              <div className="border-[rgba(210,210,210,0.25)] border-b border-solid content-stretch flex h-[44px] items-center justify-between pb-[12px] relative shrink-0 w-[304px]" data-node-id="I410:5376;410:5321" data-name="Header">
                <p className="[word-break:break-word] capitalize font-[Inter] font-bold leading-[24px] not-italic relative shrink-0 text-[#878787] text-[16px] whitespace-nowrap" data-node-id="I410:5376;410:5322">{account.account_type || 'Not provided'}</p>
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I410:5376;410:5351" data-name="Type">
                  <div className="content-stretch flex items-start py-[8px] relative shrink-0" data-node-id="I410:5376;410:5445">
                    <p className="[word-break:break-word] font-[Inter] font-medium leading-[16px] not-italic relative shrink-0 text-[#666] text-[12px] text-right whitespace-nowrap" data-node-id="I410:5376;410:5350">{account.bank_name || 'Not provided'}</p>
                  </div>
                  <div className="content-stretch flex items-center relative shrink-0" data-node-id="I410:5376;410:5323" data-name="Icon">
                    <Mastercard className="h-[32px] overflow-clip relative shrink-0 w-[48px]" />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I410:5376;410:5330" data-name="Content">
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0" data-node-id="I410:5376;410:5349" data-name="Account Details">
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5376;410:5331" data-name="Account Number">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[304px] whitespace-pre-wrap" data-node-id="I410:5376;410:5332">{account.account_number_last_4 ? `•••• ${account.account_number_last_4}` : 'Not provided'}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[128px]" data-node-id="I410:5376;410:5333">
                      Account Number<span className="absolute left-0 top-[20px] w-[304px] whitespace-nowrap text-[12px] leading-[16px]">Branch: {account.branch_name || 'Not provided'}</span>
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5376;410:5335" data-name="Total amount">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[125px]" data-node-id="I410:5376;410:5336">{`$${account.balance.toLocaleString('en-US', { maximumFractionDigits: 4 })}`}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[125px]" data-node-id="I410:5376;410:5337">
                      Total amount
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex items-center justify-between relative shrink-0 w-[303px]" data-node-id="I410:5376;410:5338" data-name="Footer">
                  <button type="button" onClick={() => onDelete(account)} aria-label={`Delete ${account.bank_name}`} className="[word-break:break-word] font-[Inter] font-normal leading-[24px] not-italic relative shrink-0 text-[#299d91] text-[16px] w-[116px] text-left focus-visible:outline focus-visible:outline-2" data-node-id="I410:5376;410:5340">
                    Delete
                  </button>
                  <Link to={`/accounts/${account.id}`} className="bg-[#299d91] content-stretch cursor-pointer flex gap-[8px] items-center px-[20px] py-[8px] relative rounded-[4px] shrink-0" data-node-id="I410:5376;410:5339" data-name="Button">
                    <p className="[word-break:break-word] capitalize font-[Inter] font-medium leading-[20px] not-italic relative shrink-0 text-[14px] text-left text-white whitespace-nowrap" data-node-id="I410:5376;410:5339;36:1180">
                      Details
                    </p>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I410:5376;410:5339;36:1181" data-name="chevron-right">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronRight} />
                    </div>
                  </Link>
                </div>
              </div>
            </div>);
    case 1: return (<div className="bg-white content-stretch drop-shadow-[0px_20px_12.5px_rgba(76,103,100,0.1)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[8px] shrink-0" data-node-id="410:5354" data-name="Account Type">
              <div className="border-[rgba(210,210,210,0.25)] border-b border-solid content-stretch flex h-[44px] items-center justify-between pb-[12px] relative shrink-0 w-[304px]" data-node-id="I410:5354;410:5321" data-name="Header">
                <p className="[word-break:break-word] capitalize font-[Inter] font-bold leading-[24px] not-italic relative shrink-0 text-[#878787] text-[16px] whitespace-nowrap" data-node-id="I410:5354;410:5322">{account.account_type || 'Not provided'}</p>
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I410:5354;410:5351" data-name="Type">
                  <div className="content-stretch flex items-start py-[8px] relative shrink-0" data-node-id="I410:5354;410:5445">
                    <p className="[word-break:break-word] font-[Inter] font-medium leading-[16px] not-italic relative shrink-0 text-[#666] text-[12px] text-right whitespace-nowrap" data-node-id="I410:5354;410:5350">{account.bank_name || 'Not provided'}</p>
                  </div>
                  <div className="content-stretch flex items-center relative shrink-0" data-node-id="I410:5354;410:5323" data-name="Icon">
                    <div className="h-[32px] overflow-clip relative shrink-0 w-[48px]" data-node-id="I410:5354;410:5347" data-name="Visacard">
                      <div className="absolute h-[14px] left-px top-[9px] w-[46px]" data-node-id="I410:5354;410:5347;410:5466" data-name="Visa_Logo 1">
                        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgVisaLogo1} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I410:5354;410:5330" data-name="Content">
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0" data-node-id="I410:5354;410:5349" data-name="Account Details">
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5354;410:5331" data-name="Account Number">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[304px] whitespace-pre-wrap" data-node-id="I410:5354;410:5332">{account.account_number_last_4 ? `•••• ${account.account_number_last_4}` : 'Not provided'}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[128px]" data-node-id="I410:5354;410:5333">
                      Account Number<span className="absolute left-0 top-[20px] w-[304px] whitespace-nowrap text-[12px] leading-[16px]">Branch: {account.branch_name || 'Not provided'}</span>
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5354;410:5335" data-name="Total amount">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[125px]" data-node-id="I410:5354;410:5336">{`$${account.balance.toLocaleString('en-US', { maximumFractionDigits: 4 })}`}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[125px]" data-node-id="I410:5354;410:5337">
                      Total amount
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex items-center justify-between relative shrink-0 w-[303px]" data-node-id="I410:5354;410:5338" data-name="Footer">
                  <button type="button" onClick={() => onDelete(account)} aria-label={`Delete ${account.bank_name}`} className="[word-break:break-word] font-[Inter] font-normal leading-[24px] not-italic relative shrink-0 text-[#299d91] text-[16px] w-[116px] text-left focus-visible:outline focus-visible:outline-2" data-node-id="I410:5354;410:5340">
                    Delete
                  </button>
                  <Link to={`/accounts/${account.id}`} className="bg-[#299d91] content-stretch cursor-pointer flex gap-[8px] items-center px-[20px] py-[8px] relative rounded-[4px] shrink-0" data-node-id="I410:5354;410:5339" data-name="Button">
                    <p className="[word-break:break-word] capitalize font-[Inter] font-medium leading-[20px] not-italic relative shrink-0 text-[14px] text-left text-white whitespace-nowrap" data-node-id="I410:5354;410:5339;36:1180">
                      Details
                    </p>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I410:5354;410:5339;36:1181" data-name="chevron-right">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronRight} />
                    </div>
                  </Link>
                </div>
              </div>
            </div>);
    case 2: return (<div className="bg-white content-stretch drop-shadow-[0px_20px_12.5px_rgba(76,103,100,0.1)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[8px] shrink-0" data-node-id="410:5421" data-name="Account Type">
              <div className="border-[rgba(210,210,210,0.25)] border-b border-solid content-stretch flex h-[44px] items-center justify-between pb-[12px] relative shrink-0 w-[304px]" data-node-id="I410:5421;410:5321" data-name="Header">
                <p className="[word-break:break-word] capitalize font-[Inter] font-bold leading-[24px] not-italic relative shrink-0 text-[#878787] text-[16px] whitespace-nowrap" data-node-id="I410:5421;410:5322">{account.account_type || 'Not provided'}</p>
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I410:5421;410:5351" data-name="Type">
                  <div className="content-stretch flex items-start py-[8px] relative shrink-0" data-node-id="I410:5421;410:5445">
                    <p className="[word-break:break-word] font-[Inter] font-medium leading-[16px] not-italic relative shrink-0 text-[#666] text-[12px] text-right whitespace-nowrap" data-node-id="I410:5421;410:5350">{account.bank_name || 'Not provided'}</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I410:5421;410:5330" data-name="Content">
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0" data-node-id="I410:5421;410:5349" data-name="Account Details">
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5421;410:5331" data-name="Account Number">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[304px] whitespace-pre-wrap" data-node-id="I410:5421;410:5332">{account.account_number_last_4 ? `•••• ${account.account_number_last_4}` : 'Not provided'}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[128px]" data-node-id="I410:5421;410:5333">
                      Account Number<span className="absolute left-0 top-[20px] w-[304px] whitespace-nowrap text-[12px] leading-[16px]">Branch: {account.branch_name || 'Not provided'}</span>
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5421;410:5335" data-name="Total amount">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[125px]" data-node-id="I410:5421;410:5336">{`$${account.balance.toLocaleString('en-US', { maximumFractionDigits: 4 })}`}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[125px]" data-node-id="I410:5421;410:5337">
                      Total amount
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex items-center justify-between relative shrink-0 w-[303px]" data-node-id="I410:5421;410:5338" data-name="Footer">
                  <button type="button" onClick={() => onDelete(account)} aria-label={`Delete ${account.bank_name}`} className="[word-break:break-word] font-[Inter] font-normal leading-[24px] not-italic relative shrink-0 text-[#299d91] text-[16px] w-[116px] text-left focus-visible:outline focus-visible:outline-2" data-node-id="I410:5421;410:5340">
                    Delete
                  </button>
                  <Link to={`/accounts/${account.id}`} className="bg-[#299d91] content-stretch cursor-pointer flex gap-[8px] items-center px-[20px] py-[8px] relative rounded-[4px] shrink-0" data-node-id="I410:5421;410:5339" data-name="Button">
                    <p className="[word-break:break-word] capitalize font-[Inter] font-medium leading-[20px] not-italic relative shrink-0 text-[14px] text-left text-white whitespace-nowrap" data-node-id="I410:5421;410:5339;36:1180">
                      Details
                    </p>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I410:5421;410:5339;36:1181" data-name="chevron-right">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronRight} />
                    </div>
                  </Link>
                </div>
              </div>
            </div>);
    case 3: return (<div className="bg-white content-stretch drop-shadow-[0px_20px_12.5px_rgba(76,103,100,0.1)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[8px] shrink-0" data-node-id="410:5492" data-name="Account Type">
              <div className="border-[rgba(210,210,210,0.25)] border-b border-solid content-stretch flex h-[44px] items-center justify-between pb-[12px] relative shrink-0 w-[304px]" data-node-id="I410:5492;410:5321" data-name="Header">
                <p className="[word-break:break-word] capitalize font-[Inter] font-bold leading-[24px] not-italic relative shrink-0 text-[#878787] text-[16px] whitespace-nowrap" data-node-id="I410:5492;410:5322">{account.account_type || 'Not provided'}</p>
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I410:5492;410:5351" data-name="Type">
                  <div className="content-stretch flex items-start py-[8px] relative shrink-0" data-node-id="I410:5492;410:5445">
                    <p className="[word-break:break-word] font-[Inter] font-medium leading-[16px] not-italic relative shrink-0 text-[#666] text-[12px] text-right whitespace-nowrap" data-node-id="I410:5492;410:5350">{account.bank_name || 'Not provided'}</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I410:5492;410:5330" data-name="Content">
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0" data-node-id="I410:5492;410:5349" data-name="Account Details">
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5492;410:5331" data-name="Account Number">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[304px] whitespace-pre-wrap" data-node-id="I410:5492;410:5332">{account.account_number_last_4 ? `•••• ${account.account_number_last_4}` : 'Not provided'}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[128px]" data-node-id="I410:5492;410:5333">
                      Account Number<span className="absolute left-0 top-[20px] w-[304px] whitespace-nowrap text-[12px] leading-[16px]">Branch: {account.branch_name || 'Not provided'}</span>
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5492;410:5335" data-name="Total amount">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[125px]" data-node-id="I410:5492;410:5336">{`$${account.balance.toLocaleString('en-US', { maximumFractionDigits: 4 })}`}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[125px]" data-node-id="I410:5492;410:5337">
                      Total amount
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex items-center justify-between relative shrink-0 w-[303px]" data-node-id="I410:5492;410:5338" data-name="Footer">
                  <button type="button" onClick={() => onDelete(account)} aria-label={`Delete ${account.bank_name}`} className="[word-break:break-word] font-[Inter] font-normal leading-[24px] not-italic relative shrink-0 text-[#299d91] text-[16px] w-[116px] text-left focus-visible:outline focus-visible:outline-2" data-node-id="I410:5492;410:5340">
                    Delete
                  </button>
                  <Link to={`/accounts/${account.id}`} className="bg-[#299d91] content-stretch cursor-pointer flex gap-[8px] items-center px-[20px] py-[8px] relative rounded-[4px] shrink-0" data-node-id="I410:5492;410:5339" data-name="Button">
                    <p className="[word-break:break-word] capitalize font-[Inter] font-medium leading-[20px] not-italic relative shrink-0 text-[14px] text-left text-white whitespace-nowrap" data-node-id="I410:5492;410:5339;36:1180">
                      Details
                    </p>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I410:5492;410:5339;36:1181" data-name="chevron-right">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronRight} />
                    </div>
                  </Link>
                </div>
              </div>
            </div>);
    default: return (<div className="bg-white content-stretch drop-shadow-[0px_20px_12.5px_rgba(76,103,100,0.1)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[8px] shrink-0" data-node-id="410:5469" data-name="Account Type">
              <div className="border-[rgba(210,210,210,0.25)] border-b border-solid content-stretch flex h-[44px] items-center justify-between pb-[12px] relative shrink-0 w-[304px]" data-node-id="I410:5469;410:5321" data-name="Header">
                <p className="[word-break:break-word] capitalize font-[Inter] font-bold leading-[24px] not-italic relative shrink-0 text-[#878787] text-[16px] whitespace-nowrap" data-node-id="I410:5469;410:5322">{account.account_type || 'Not provided'}</p>
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I410:5469;410:5351" data-name="Type">
                  <div className="content-stretch flex items-start py-[8px] relative shrink-0" data-node-id="I410:5469;410:5445">
                    <p className="[word-break:break-word] font-[Inter] font-medium leading-[16px] not-italic relative shrink-0 text-[#666] text-[12px] text-right whitespace-nowrap" data-node-id="I410:5469;410:5350">{account.bank_name || 'Not provided'}</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I410:5469;410:5330" data-name="Content">
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0" data-node-id="I410:5469;410:5349" data-name="Account Details">
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5469;410:5331" data-name="Account Number">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[304px] whitespace-pre-wrap" data-node-id="I410:5469;410:5332">{account.account_number_last_4 ? `•••• ${account.account_number_last_4}` : 'Not provided'}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[128px]" data-node-id="I410:5469;410:5333">
                      Account Number<span className="absolute left-0 top-[20px] w-[304px] whitespace-nowrap text-[12px] leading-[16px]">Branch: {account.branch_name || 'Not provided'}</span>
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I410:5469;410:5335" data-name="Total amount">
                    <p className="capitalize font-[Inter] font-semibold leading-[28px] relative shrink-0 text-[#191919] text-[20px] w-[125px]" data-node-id="I410:5469;410:5336">{`$${account.balance.toLocaleString('en-US', { maximumFractionDigits: 4 })}`}</p>
                    <p className="font-[Inter] font-normal leading-[20px] relative shrink-0 text-[#9f9f9f] text-[14px] w-[125px]" data-node-id="I410:5469;410:5337">
                      Total amount
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex items-center justify-between relative shrink-0 w-[303px]" data-node-id="I410:5469;410:5338" data-name="Footer">
                  <button type="button" onClick={() => onDelete(account)} aria-label={`Delete ${account.bank_name}`} className="[word-break:break-word] font-[Inter] font-normal leading-[24px] not-italic relative shrink-0 text-[#299d91] text-[16px] w-[116px] text-left focus-visible:outline focus-visible:outline-2" data-node-id="I410:5469;410:5340">
                    Delete
                  </button>
                  <Link to={`/accounts/${account.id}`} className="bg-[#299d91] content-stretch cursor-pointer flex gap-[8px] items-center px-[20px] py-[8px] relative rounded-[4px] shrink-0" data-node-id="I410:5469;410:5339" data-name="Button">
                    <p className="[word-break:break-word] capitalize font-[Inter] font-medium leading-[20px] not-italic relative shrink-0 text-[14px] text-left text-white whitespace-nowrap" data-node-id="I410:5469;410:5339;36:1180">
                      Details
                    </p>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I410:5469;410:5339;36:1181" data-name="chevron-right">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronRight} />
                    </div>
                  </Link>
                </div>
              </div>
            </div>);
  }
}
