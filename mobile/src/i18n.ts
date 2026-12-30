import { getLocales } from 'expo-localization';
import { createContext, useContext } from 'react';

const ru = {
  tabExchange: 'Обмен', tabOrders: 'Заявки', tabSupport: 'Поддержка', tabMore: 'Ещё',
  now: 'Сейчас', buy: 'Купить юани', sell: 'Продать юани',
  give: 'Вы отдаёте', get: 'Получатель получит', payWith: 'Чем платите', sendTo: 'Куда отправить',
  optional: 'необязательно', attach: 'Приложить картинку', replace: 'Заменить', remove: 'Убрать',
  acceptBefore: 'Принимаю ', offer: 'оферту', acceptAfter: ' и понимаю риски: ошибку в данных получателя, задержки банков, изменение курса',
  create: 'Создать заявку', closed: 'Обмен закрыт', fill: 'Заполните поле «{x}»', needAccept: 'Прочитайте оферту и отметьте согласие с ней.', needAmount: 'Укажите сумму числом, например 1000.',
  rateChanged: 'Курс обновился. Проверьте суммы и отправьте ещё раз.',
  noOrders: 'Заявок пока нет', noOrdersText: 'Создайте первую на вкладке «Обмен». Статус и реквизиты появятся здесь.',
  order: 'Заявка №{x}', back: 'Назад', stepRequisites: 'Реквизиты', stepPayment: 'Оплата', stepCheck: 'Проверка', stepDone: 'Готово',
  copy: 'Скопировать реквизиты', copied: 'Скопировано', left: 'Осталось {x}', receipt: 'Чек об оплате', receiptHint: 'Скриншот или PDF до 8 МБ',
  photo: 'Картинка из галереи', file: 'Файл PDF', cancel: 'Отмена', paid: 'Я оплатил', needReceipt: 'Приложите чек: скриншот или PDF.',
  cancelOrder: 'Отменить заявку', cancelAsk: 'Отменить заявку №{x}?', yesCancel: 'Да, отменить', no: 'Нет',
  proof: 'Чек перевода', openFile: 'Открыть файл', operatorMessages: 'Сообщения оператора', newExchange: 'Новый обмен',
  telegram: 'Получать новости в Telegram', linked: 'Заявка подключена к Telegram: новости приходят и туда.',
  contactsOrder: 'Как с вами связаться?', contactsOrderText: 'Если по заявке появится вопрос, мы напишем сами. Можно заполнить не всё.',
  contactsSupport: 'Контакты для ответа', agreeBefore: 'Даю ', agree: 'согласие на обработку данных', save: 'Сохранить', later: 'Не сейчас',
  saved: 'Спасибо, контакты сохранены.', needOne: 'Заполните хотя бы одно поле.', needAgree: 'Отметьте согласие на обработку данных.',
  supportHint: 'Напишите ваш вопрос. Ответ оператора появится здесь.', message: 'Ваше сообщение', send: 'Отправить', you: 'Вы', operator: 'Оператор',
  language: 'Язык', documents: 'Документы', offerTitle: 'Оферта и риски', consentTitle: 'Обработка данных', bot: 'Открыть бота в Telegram', version: 'Версия {x}',
  trademark: 'Alipay и WeChat Pay — товарные знаки своих владельцев. Сервис с ними не связан.',
  offline: 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.', busy: 'Слишком много запросов. Подождите минуту.', tooBig: 'Файл слишком большой: нужен до 8 МБ.',
  failed: 'Не получилось. Попробуйте ещё раз.', retry: 'Повторить', cannotOpen: 'На телефоне нет приложения, чтобы открыть этот файл.',
};
type Dict = typeof ru;

const en: Dict = {
  tabExchange: 'Exchange', tabOrders: 'Orders', tabSupport: 'Support', tabMore: 'More',
  now: 'Now', buy: 'Buy yuan', sell: 'Sell yuan',
  give: 'You send', get: 'Recipient gets', payWith: 'Pay with', sendTo: 'Send to',
  optional: 'optional', attach: 'Attach an image', replace: 'Replace', remove: 'Remove',
  acceptBefore: 'I accept the ', offer: 'terms', acceptAfter: ' and understand the risks: mistakes in recipient details, bank delays, rate changes',
  create: 'Create order', closed: 'Exchange is closed', fill: 'Fill in “{x}”', needAccept: 'Read the terms and tick the box to accept them.', needAmount: 'Enter the amount as a number, for example 1000.',
  rateChanged: 'The rate has changed. Check the amounts and submit again.',
  noOrders: 'No orders yet', noOrdersText: 'Create your first one on the Exchange tab. Its status and payment details will appear here.',
  order: 'Order No. {x}', back: 'Back', stepRequisites: 'Details', stepPayment: 'Payment', stepCheck: 'Checking', stepDone: 'Done',
  copy: 'Copy payment details', copied: 'Copied', left: '{x} left', receipt: 'Payment receipt', receiptHint: 'Screenshot or PDF, up to 8 MB',
  photo: 'Image from gallery', file: 'PDF file', cancel: 'Cancel', paid: 'I have paid', needReceipt: 'Attach the receipt: a screenshot or a PDF.',
  cancelOrder: 'Cancel order', cancelAsk: 'Cancel order No. {x}?', yesCancel: 'Yes, cancel it', no: 'No',
  proof: 'Transfer receipt', openFile: 'Open file', operatorMessages: 'Messages from the operator', newExchange: 'New exchange',
  telegram: 'Get updates in Telegram', linked: 'This order is linked to Telegram, so updates arrive there too.',
  contactsOrder: 'How can we reach you?', contactsOrderText: 'We will write to you if a question comes up about your order. You can leave some fields empty.',
  contactsSupport: 'Contacts for our reply', agreeBefore: 'I give my ', agree: 'consent to data processing', save: 'Save', later: 'Not now',
  saved: 'Thank you, your contacts are saved.', needOne: 'Fill in at least one field.', needAgree: 'Tick the box to consent to data processing.',
  supportHint: 'Write your question. The operator’s reply will appear here.', message: 'Your message', send: 'Send', you: 'You', operator: 'Operator',
  language: 'Language', documents: 'Documents', offerTitle: 'Terms and risks', consentTitle: 'Data processing', bot: 'Open the Telegram bot', version: 'Version {x}',
  trademark: 'Alipay and WeChat Pay are trademarks of their owners. This service is not affiliated with them.',
  offline: 'Cannot reach the server. Check your connection and try again.', busy: 'Too many requests. Wait a minute.', tooBig: 'The file is too large: 8 MB is the limit.',
  failed: 'That did not work. Try again.', retry: 'Try again', cannotOpen: 'There is no app on this phone that can open the file.',
};

const zh: Dict = {
  tabExchange: '兑换', tabOrders: '订单', tabSupport: '客服', tabMore: '更多',
  now: '当前汇率', buy: '购买人民币', sell: '出售人民币',
  give: '您支付', get: '收款人收到', payWith: '付款方式', sendTo: '收款方式',
  optional: '选填', attach: '添加图片', replace: '更换', remove: '移除',
  acceptBefore: '我接受', offer: '服务条款', acceptAfter: '，并了解相关风险：收款信息填写错误、银行延迟、汇率变动',
  create: '创建订单', closed: '兑换已关闭', fill: '请填写“{x}”', needAccept: '请阅读服务条款并勾选同意。', needAmount: '请输入数字金额，例如 1000。',
  rateChanged: '汇率已更新，请核对金额后重新提交。',
  noOrders: '暂无订单', noOrdersText: '请在“兑换”页创建第一个订单，状态和付款信息会显示在这里。',
  order: '订单 №{x}', back: '返回', stepRequisites: '付款信息', stepPayment: '付款', stepCheck: '核实', stepDone: '完成',
  copy: '复制付款信息', copied: '已复制', left: '剩余 {x}', receipt: '付款凭证', receiptHint: '截图或 PDF，不超过 8 MB',
  photo: '从相册选择图片', file: 'PDF 文件', cancel: '取消', paid: '我已付款', needReceipt: '请上传付款凭证：截图或 PDF。',
  cancelOrder: '取消订单', cancelAsk: '确定取消订单 №{x}？', yesCancel: '确定取消', no: '不取消',
  proof: '转账凭证', openFile: '打开文件', operatorMessages: '客服消息', newExchange: '新的兑换',
  telegram: '在 Telegram 接收通知', linked: '订单已关联 Telegram，通知也会发送到那里。',
  contactsOrder: '如何联系您？', contactsOrderText: '如果订单有问题，我们会主动联系您。可以只填写部分内容。',
  contactsSupport: '用于回复的联系方式', agreeBefore: '我同意', agree: '个人信息处理条款', save: '保存', later: '以后再说',
  saved: '谢谢，联系方式已保存。', needOne: '请至少填写一项。', needAgree: '请勾选同意个人信息处理条款。',
  supportHint: '请写下您的问题，客服的回复会显示在这里。', message: '您的消息', send: '发送', you: '您', operator: '客服',
  language: '语言', documents: '文件', offerTitle: '服务条款与风险', consentTitle: '个人信息处理', bot: '打开 Telegram 机器人', version: '版本 {x}',
  trademark: 'Alipay 和 WeChat Pay 是其各自所有者的商标，本服务与其无关联。',
  offline: '无法连接服务器，请检查网络后重试。', busy: '请求过于频繁，请稍等一分钟。', tooBig: '文件过大，不能超过 8 MB。',
  failed: '操作失败，请重试。', retry: '重试', cannotOpen: '手机上没有可以打开此文件的应用。',
};

export const DICTS = { ru, zh, en };
export type Lang = keyof typeof DICTS;
export const LANGS: [Lang, string][] = [['ru', 'Русский'], ['zh', '中文'], ['en', 'English']];

export const isLang = (x: unknown): x is Lang => typeof x === 'string' && x in DICTS;
/** Язык телефона, а если его нет среди наших — английский. */
export const phoneLang = (): Lang => {
  const code = getLocales()[0]?.languageCode;
  return isLang(code) ? code : 'en';
};

export const translate = (lang: Lang, key: keyof Dict, x: string | number = '') => DICTS[lang][key].replace('{x}', String(x));
export type T = (key: keyof Dict, x?: string | number) => string;

export const LangContext = createContext<{ lang: Lang; t: T; setLang: (l: Lang) => void }>(null!);
export const useLang = () => useContext(LangContext);
