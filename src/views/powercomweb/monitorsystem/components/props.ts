import { PropType } from 'vue';

export interface BasicProps {
  width: string;
  height: string;
}

export const basicProps = {
  width: {
    type: String as PropType<string>,
    default: '100%',
  },
  height: {
    type: String as PropType<string>,
    default: '100%',
  },
};

export const basicProps_4 = {
  width: {
    type: String as PropType<string>,
    default: '40%',
  },
  height: {
    type: String as PropType<string>,
    default: '100%',
  },
};

export const basicProps_2 = {
  width: {
    type: String as PropType<string>,
    default: '20%',
  },
  height: {
    type: String as PropType<string>,
    default: '100%',
  },
};
