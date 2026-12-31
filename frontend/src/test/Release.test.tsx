import React from 'react';
import {fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter,Routes,Route,Link} from 'react-router-dom';
import {it,expect,vi} from 'vitest';
import {Footer} from '../components/Footer';
import {ContactPage} from '../pages/SecondaryPages';
import {PartnersSection,PortfolioSection} from '../components/sections/HomeSections';
import {BrandFields} from '../admin/BrandFields';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';

vi.mock('../components/MatrixRain',()=>({MatrixRain:()=>null}));
vi.mock('../components/Navbar',()=>({Navbar:()=>null}));
vi.mock('../components/PageBanner',()=>({PageBanner:()=>null}));
const bundle:any={contact:{},company:{name:'Cotronics'},navigation:[],socialLinks:[],branding:{},portfolioCategories:[],
  portfolio:Array.from({length:8},(_,id)=>({id,slug:'project-'+id,title:'Project '+id,projectType:'PRODUCT'}))};

it('opens an editable collaboration inquiry and clears just the subject on ordinary contact navigation',()=>{
  render(<MemoryRouter><Link to="/contact">Ordinary inquiry</Link><Routes>
    <Route path="/" element={<Footer bundle={bundle}/>} />
    <Route path="/contact" element={<ContactPage bundle={bundle}/>}/>
  </Routes></MemoryRouter>);
  fireEvent.click(screen.getByText('Want to join us?'));
  expect(screen.getByLabelText('Subject')).toHaveValue('Collaboration request');
  fireEvent.change(screen.getByLabelText('Subject'),{target:{value:'Workshop'}});
  expect(screen.getByLabelText('Subject')).toHaveValue('Workshop');
  fireEvent.change(screen.getByLabelText('Full name'),{target:{value:'Test person'}});
  fireEvent.click(screen.getByText('Ordinary inquiry'));
  expect(screen.getByLabelText('Subject')).toHaveValue('');
  expect(screen.getByLabelText('Full name')).toHaveValue('Test person');
});

it('limits only the homepage to the first six projects',()=>{
  const view=(home:boolean)=><MemoryRouter><PortfolioSection home={home} bundle={bundle}/></MemoryRouter>;
  const {rerender}=render(view(true));
  expect(screen.getAllByText('View Details')).toHaveLength(6);
  expect(document.querySelector('.project-grid')).toHaveClass('justify-content-center');
  expect(screen.getByText('View More Projects')).toHaveAttribute('href','/portfolio');
  rerender(view(false));
  expect(screen.getAllByText('View Details')).toHaveLength(8);
  expect(document.querySelector('.project-grid')).toHaveClass('justify-content-start');
});

it('updates the visual gradient without exposing code',()=>{
  const client=new QueryClient();
  client.setQueryData(['brand-images'],{items:[]});
  const update=vi.fn();
  render(<QueryClientProvider client={client}><BrandFields form={{}} update={update}/></QueryClientProvider>);
  fireEvent.change(screen.getByLabelText('Position 2'),{target:{value:'62'}});
  expect(update.mock.calls[0][0].heroGradient).toContain('62%');
});

it('keeps logos visible without turning missing partner addresses into dead links',()=>{
  const partners = [
    {id:1,name:'Dom Gadgets',websiteUrl:'https://domgadgets.co.tz/',logoUrl:'/dom.png'},
    {id:2,name:'FikaGo',websiteUrl:'#',logoUrl:'/fikago.png'}
  ];
  render(<PartnersSection bundle={{...bundle, partners}}/>);
  expect(screen.getByRole('link',{name:'Dom Gadgets'})).toHaveAttribute('href',partners[0].websiteUrl);
  expect(screen.getByAltText('FikaGo').closest('a')).toBeNull();
});
