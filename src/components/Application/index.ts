import { withInstall } from '@/utils';

import appLogo from './src/AppLogo.vue';
import appProvider from './src/AppProvider.vue';
import appSearch from './src/search/AppSearch.vue';
import appLocalePicker from './src/AppLocalePicker.vue';
import appDarkModeToggle from './src/AppDarkModeToggle.vue';
import alarmDistribution from './src/AlarmDistribution.vue';
import noAckAlarmList from './src/NoAckAlarmList.vue';
import operatelog from './src/operatelog.vue';

export { useAppProviderContext } from './src/useAppContext';

export const AppLogo = withInstall(appLogo);
export const AppProvider = withInstall(appProvider);
export const AppSearch = withInstall(appSearch);
export const AppLocalePicker = withInstall(appLocalePicker);
export const AppDarkModeToggle = withInstall(appDarkModeToggle);
export const AlarmDistribution = withInstall(alarmDistribution);
export const NoAckAlarmList = withInstall(noAckAlarmList);
export const Operatelog = withInstall(operatelog);
