// CR-05 spike (D-120): render Platforms Code React components under our production CSP. Throwaway code, never merged.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  DgaButton, DgaTextInput, DgaDropdown, DgaDataTable, DgaCard, DgaMetric, DgaInlineAlert, DgaModal,
  DgaSlideoutMenu, DgaMenuItem, DgaHeader,
} from 'platformscode-new-react';

const en = new URLSearchParams(location.search).get('lang') === 'en';
document.documentElement.lang = en ? 'en' : 'ar';
document.documentElement.dir = en ? 'ltr' : 'rtl';
const t = (ar: string, e: string) => (en ? e : ar);

const header = {
  fullWidth: true, divider: true, subMenuBackground: 'white', subMenuFullWidth: false,
  logoSrc: '', logoLink: '/',                           // no government logo (D-114)
  headerLinks: [{ label: t('لوحة المؤشرات', 'Dashboard'), icon: '', subMenu: [] },
                { label: t('قائمة الأصول', 'Asset list'), icon: '', subMenu: [] }],
  actions: [],
} as never;

function Spike() {
  return (
    <>
      <section data-c="header"><DgaHeader config={header} /></section>
      <main style={{ padding: 0 }} data-note="the only React style prop in this page; used to test style attributes">
        <h1>{t('إدارة الأصول الجغرافية', 'Geographic asset management')}</h1>
        <section data-c="button">
          <DgaButton label={t('إضافة أصل', 'Add asset')} variant={'primary' as never} />
          <DgaButton label={t('تعديل', 'Edit')} variant={'secondary' as never} />
        </section>
        <section data-c="text-input"><DgaTextInput label={t('اسم الأصل', 'Asset name')} name="name" helperText={t('حتى 100 حرف', 'Up to 100 characters')} /></section>
        <section data-c="select">
          <DgaDropdown id="cat" label={t('التصنيف', 'Category')} placeholder={t('اختر التصنيف', 'Choose a category')}
            options={[{ label: t('أعمدة الإنارة', 'Street lights'), value: '1' }, { label: t('الأشجار', 'Trees'), value: '2' }]}
            optionLabel="label" trackBy="value" />
        </section>
        <section data-c="table">
          <DgaDataTable columns={[{ label: t('رقم الأصل', 'Asset no.') }, { label: t('اسم الأصل', 'Name') }, { label: t('الحالة', 'Condition') }]}
            data={[{ a: 'GA-000001', b: t('عمود إنارة 1', 'Street light 1'), c: t('بحالة جيدة', 'Good') },
                   { a: 'GA-000002', b: t('شجرة نخيل', 'Palm tree'), c: t('يحتاج إلى صيانة', 'Needs maintenance') }]}
            rowDivider />
        </section>
        <section data-c="card"><DgaCard cardTitle={t('إجمالي الأصول', 'Total assets')} description="46" showTitle showDescription effect="stroke" /></section>
        <section data-c="kpi"><DgaMetric label={t('إجمالي الأصول', 'Total assets')} percentage="46" showInfo /></section>
        <section data-c="alert"><DgaInlineAlert type="error" leadText={t('تعذّر الحفظ', 'Could not save')} helperText={t('تحقق من الحقول المطلوبة', 'Check the required fields')} /></section>
        <section data-c="side-nav">
          <DgaSlideoutMenu open anchor={en ? 'left' : 'right'} backgroundColor="white">
            <DgaMenuItem label={t('لوحة المؤشرات', 'Dashboard')} selected />
            <DgaMenuItem label={t('قائمة الأصول', 'Asset list')} />
            <DgaMenuItem label={t('الخريطة', 'Map')} />
          </DgaSlideoutMenu>
        </section>
        <section data-c="dialog">
          <DgaModal open modalTitle={t('حذف الأصل؟', 'Delete the asset?')} name="del" closeButton
            buttonsList={[{ label: t('إلغاء', 'Cancel') }, { label: t('حذف', 'Delete') }] as never} />
        </section>
      </main>
    </>
  );
}
createRoot(document.getElementById('root')!).render(<StrictMode><Spike /></StrictMode>);
