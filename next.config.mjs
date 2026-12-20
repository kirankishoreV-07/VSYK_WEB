const backend = process.env.VSYK_BACKEND_URL || 'https://p01--vsykbackend--mrhmnzsy2ytf.code.run';
const legacy = {
  '/login': '/portal/login', '/app': '/portal/member',
  '/app/chits/:id':'/portal/member/chit/:id', '/app/auctions':'/portal/member/member-auctions',
  '/app/:path*':'/portal/member/:path*','/admin':'/portal/admin/dashboard',
  '/admin/:path*':'/portal/admin/:path*',
};
export default {
  reactStrictMode:true,
  images:{remotePatterns:[{protocol:'https',hostname:'images.unsplash.com'}]},
  async redirects(){return Object.entries(legacy).map(([source,destination])=>({source,destination, permanent:false}));},
  async rewrites(){return {
    beforeFiles:['support','privacy-policy'].map(path=>({source:'/vsyk-api/'+path,destination:backend+'/'+path})),
    afterFiles:[],fallback:[{source:'/portal/:path*',destination:'/portal/index.html'}],
  };},
  async headers(){return [{source:'/portal/:path*',headers:[
    {key:'X-Robots-Tag',value:'noindex, nofollow'},
    {key:'X-Frame-Options',value:'DENY'},
    {key:'Cache-Control',value:'private, no-store'},
  ]}];}
};
