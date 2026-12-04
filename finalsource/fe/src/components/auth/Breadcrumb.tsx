import { Link } from 'react-router-dom';
import homeIcon from '../../assets/clicon/18a24.svg';
import caretRight from '../../assets/clicon/85d37.svg';

export function Breadcrumb({ current, previous }: { current: string; previous?: { label: string; to: string } }) {
  return (
    <div className="breadcrumb-bar">
      <div className="site-width breadcrumb-content">
        <img alt="" src={homeIcon} />
        <Link to="/">Home</Link>
        <img alt="" className="breadcrumb-caret" src={caretRight} />
        {previous && <><Link to={previous.to}>{previous.label}</Link><img alt="" className="breadcrumb-caret" src={caretRight} /></>}
        <span aria-current="page">{current}</span>
      </div>
    </div>
  );
}
