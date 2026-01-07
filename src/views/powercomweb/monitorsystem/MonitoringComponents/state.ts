export default ({
  PW_NodeState: {
    //  PW_NS_Unknown: 0,//未知，无效
    //  PW_NS_Normal: 1,//正常，未告警
    //  PW_NSQ_WarningAlarmACK: 2,//量告警，已确认
    //  PW_NSQ_MinnerAlarmACK: 3,//量告警，已确认
    //  PW_NSQ_MajorAlarmACK: 4,//量告警，已确认
    //  PW_NSQ_CritalAlarmACK: 5,//量告警，已确认
    //  PW_NSQ_WarningAlarm: 6,//量告警，未确认

    //  PW_NSQ_MinnerAlarm: 7,//量告警，未确认
    //  PW_NSQ_MajorAlarm: 8,//量告警，未确认
    //  PW_NSQ_CritalAlarm: 9,//量告警，未确认
    //  PW_NSC_AlarmACK: 10,//通道告警，已确认
    //  PW_NSC_Alarm: 11//通道告警，未确认

    PW_NS_Unknown: 0, // 未知，无效
    PW_NS_Normal: 1, // 正常，未告警

    PW_NSQ_WarningAlarmACK: 2, // 量告警，已确认
    PW_NSQ_MinnerAlarmACK: 3, // 量告警，已确认
    PW_NSQ_MajorAlarmACK: 4, // 量告警，已确认
    PW_NSQ_CritalAlarmACK: 5, // 量告警，已确认
    PW_NSC_AlarmACK: 6, // 通道告警，已确认

    PW_NSQ_WarningAlarm: 7, // 量告警，未确认
    PW_NSQ_MinnerAlarm: 8, // 量告警，未确认
    PW_NSQ_MajorAlarm: 9, // 量告警，未确认
    PW_NSQ_CritalAlarm: 10, // 量告警，未确认

    PW_NSC_Alarm: 11, // 通道告警，未确认
  },
  PW_StateColor: {
    PW_SC_Unknown: 'rgb(200,200,200)', // 未知，无效
    PW_SC_Normal: 'rgb(0,255,0)', // 正常，未告警

    PW_SC_WarningAlarm: 'rgb(0,255,255)', // 警告量告警
    PW_SC_MinnerAlarm: 'rgb(255.255.0)', // 次要告警
    PW_SC_MajorAlarm: 'rgb(255,128,0)', // 主要告警
    PW_SC_CritalAlarm: 'rgb(255,0,0)', // 紧急告警
    pw_sc_ChannelAlarm: 'rgb(0,0,255)', // 通道告警
  },
  PW_DisplayType: {
    PW_DT_Status: 'DISPLAY_STATUS',
    PW_DT_Name: 'DISPLAY_NAME',
    PW_DT_Value: 'DISPLAY_VALUE',
    PW_DT_Link: 'DISPLAY_LINK',
  },
  PW_DisplayFillType: {
    PW_FT_Fill: 'FILL_TYPE_FILL',
    PW_FT_Around: 'FILL_TYPE_AROUND',
  },
  PW_DisplayAlarmType: {
    PW_AT_Default: 'USE_DEFAULT_COLOR', // 默认
    PW_AT_NoFlash: 'USE_NO_FLASH_COLOR', // 不闪
    PW_AT_Normal: 'USE_NORMAL_COLOR', // 正常颜色和告警颜色
    PW_AT_Self: 'USE_SELF_COLOR', // 图形本身颜色和告警颜色
    PW_AT_Transparent: 'USE_TRANSPARENT_COLOR', // 透明和告警颜色
    PW_AT_Global: 'USE_GLOBAL_COLOR', // 全局颜色和告警颜色
  },
})
