'use client';

import React from 'react';
import { ServiceStat } from '@/lib/types';
import RegionalIncidentBreakdown from './RegionalIncidentBreakdown';

interface ServiceBreakdownProps {
  services?: ServiceStat[];
}

export function ServiceBreakdownTable(_props: ServiceBreakdownProps = {}) {
  return <RegionalIncidentBreakdown />;
}

export default ServiceBreakdownTable;

