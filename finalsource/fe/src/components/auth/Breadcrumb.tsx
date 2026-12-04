import { Link } from 'react-router-dom';
import { Fragment } from 'react';
import homeIcon from '../../assets/clicon/18a24.svg';
import caretRight from '../../assets/clicon/85d37.svg';

type BreadcrumbStep = { label: string; to: string };

export function Breadcrumb({ current, previous, ancestors = [] }: { current: string; previous?: BreadcrumbStep; ancestors?: BreadcrumbStep[] }) {
  return (
    <div className="breadcrumb-bar">
      <div className="site-width breadcrumb-content">
        <img alt="" src={homeIcon} />
        <Link to="/">Home</Link>
        <img alt="" className="breadcrumb-caret" src={caretRight} />
        {ancestors.map((step) => <Fragment key={`${step.label}-${step.to}`}><Link to={step.to}>{step.label}</Link><img alt="" className="breadcrumb-caret" src={caretRight} /></Fragment>)}
        {previous && <><Link to={previous.to}>{previous.label}</Link><img alt="" className="breadcrumb-caret" src={caretRight} /></>}
        <span aria-current="page">{current}</span>
      </div>
    </div>
  );
}
