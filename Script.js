function main(config) {
  // --- 1. 基础配置 ---
  config["mode"] = "rule";                // 规则模式
  config["ipv6"] = true;                  // IPv6 支持
  config["allow-lan"] = true;             // 允许局域网
  config["udp"] = true;                   // UDP 转发支持
  config["log-level"] = "warning";        // 仅记录警告
  config["unified-delay"] = true;         // 统一延迟
  config["tcp-concurrent"] = true;        // TCP 并发连接
  config["tcp-fast-open"] = true;         // 开启 TFO
  config["inbound-tfo"] = true;           // 入站 TCP Fast Open
  config["inbound-mptcp"] = true;         // 入站 Multipath TCP
  config["find-process-mode"] = "strict"; // 严格进程匹配
      // Profile 相关设置
  config["profile"] = { 
    ...(config["profile"] || {}),         // 继承 YAML 中的 Profile 设置
    "store-selected": true,               // 记住策略组中手动选择的节点或策略
    "store-fake-ip": true                 // 持久化 Fake-IP 与域名的映射
  };
      // Geo 相关设置
  config["geodata-mode"] = true;          // Geodata 模式
  config["geo-auto-update"] = true;       // 自动更新
  config["geo-update-interval"] = 24;     // 更新时间，单位为小时
  config["geodata-loader"] = "standard";
  config["geox-url"] = {
    "geoip": "https://github.com/Loyalsoldier/v2ray-rules-dat/releases/latest/download/geoip.dat",
    "geosite": "https://github.com/Loyalsoldier/v2ray-rules-dat/releases/latest/download/geosite.dat",
    "mmdb": "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/country.mmdb",
    "asn": "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/GeoLite2-ASN.mmdb"
  };  

  // --- 2. TUN ---
  config["tun"] = {
    ...(config["tun"] || {}),                 // 继承 YAML 中的 MTU 和网卡名设置
    "enable": true,                           // 开启 TUN 模式
    "stack": "mixed",                         // 使用 system gvisor mixed mips
    "auto-route": true,                       // 自动设置路由
    "auto-detect-interface": true,            // 自动识别网卡
    "auto-redirect": true,                    // 通过 nftables 规则来拦截重定向流量，仅支持 Linux
    "gso": true,                              // 启用通用分段卸载，仅支持 Linux
    "gso-max-size": 65536,                    // 数据块的最大长度，仅支持 Linux
    "dns-hijack": ["any:53", "tcp://any:53"], // 劫持 UDP 和 TCP 的 53 端口 DNS
    "mtu": 1500,                              // MTU 设置，通用 1500
    "endpoint-independent-nat": true,         // 全锥形 NAT 
    "udp-timeout": 300,                       // UDP 超时，单位为秒
    "strict-route": true,                     // 路由逻辑
  };

  // --- 3. 流量嗅探 ---
  config["sniffer"] = { 
    ...(config["sniffer"] || {}),         // 继承 YAML 中的嗅探设置
    "enable": true,                       // 开启嗅探
    "force-dns-mapping": true,            // 对 redir-host 类型识别的流量进行强制嗅探
    "parse-pure-ip": true,                // 尝试嗅探未获取到域名的流量
    "override-destination": true,         // 将嗅探到的域名作为实际连接目标
    "sniff": {
      "TLS": { "ports": [443, 8443, 2083, 2087, 2096] },  // 识别 HTTPS 流量
      "HTTP": { "ports": [80, "8080-8880"] },             // 识别 HTTP 流量
      "QUIC": { "ports": [443, 8443] }                    // 识别 QUIC 流量
    }
  };

  // --- 4. DNS ---
  config["dns"] = {
    ...(config["dns"] || {}), // 继承 YAML 中的 DNS 设置
    "cache-algorithm": "arc", // 自适应替换缓存
    "cache-max-size": 8192,   // DNS 缓存条目数
    "use-hosts": true,        // 使用配置中的 hosts
    "use-system-hosts": true  // 使用系统 hosts
  };

  // --- 5. 策略组 ---
  config["proxy-groups"] = [
    { name: "🚀 节点选择", type: "select", proxies: ["🇯🇵 日本优选", "🇭🇰 香港优选", "DIRECT"], "include-all": true },
    { name: "🏠 家宽中转", type: "select", proxies: ["🇯🇵 日本优选", "🇭🇰 香港优选"], "include-all": true },
    { name: "🇯🇵 日本优选", type: "select", filter: "(?i)🇯🇵|JP|日本|Japan", url: "https://www.apple.com/library/test/success.html", interval: 300, tolerance: 50, "include-all": true },
    { name: "🇭🇰 香港优选", type: "select", filter: "(?i)🇭🇰|HK|香港|HongKong|Hong Kong", url: "https://www.apple.com/library/test/success.html", interval: 300, tolerance: 50, "include-all": true },

    // 独立策略组
    { name: "🎮 GAME", type: "select", proxies: ["🚀 节点选择", "DIRECT"], "include-all": true },
    { name: "🐋 DeepSeek", type: "select", proxies: ["🚀 节点选择", "DIRECT"], "include-all": true },
    { name: "🎵 Spotify", type: "select", proxies: ["🚀 节点选择", "DIRECT"], "include-all": true },
    { name: "🔍 Bing", type: "select", proxies: ["DIRECT", "🚀 节点选择"], "include-all": true },
    { name: "🔍 YAHOO&AOL", type: "select", proxies: ["🚀 节点选择", "DIRECT"], "include-all": true },
    { name: "🍎 苹果服务", type: "select", proxies: ["DIRECT", "🚀 节点选择"], "include-all": true },
    { name: "🪟 微软服务", type: "select", proxies: ["DIRECT", "🚀 节点选择"], "include-all": true },
    { name: "☁️ iCloud", type: "select", proxies: ["DIRECT", "🚀 节点选择"], "include-all": true },
    { name: "☁️ OneDrive", type: "select", proxies: ["🚀 节点选择", "DIRECT"], "include-all": true },
    { name: "🚀 Speedtest", type: "select", proxies: ["🚀 节点选择", "DIRECT"], "include-all": true },
    { name: "🎮 Steam CN", type: "select", proxies: ["DIRECT", "🚀 节点选择"], "include-all": true },
    { name: "🎮 Steam 商店/聊天/工坊", type: "select", proxies: ["🚀 节点选择", "DIRECT"], "include-all": true },

    // 基础策略
    { name: "🚫 广告拦截", type: "select", proxies: ["REJECT", "DIRECT"] },
    { name: "🐟 漏网之鱼", type: "select", proxies: ["🚀 节点选择", "DIRECT"] },
    { name: "GLOBAL", type: "select", proxies: ["🚀 节点选择", "🇯🇵 日本优选", "🇭🇰 香港优选", "DIRECT"], "include-all": true }
  ];

  // --- 6. 规则集 ---
  config["rule-providers"] = {
    // 广告拦截
    reject: { type: "http", behavior: "domain", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/reject.txt", path: "./ruleset/reject.yaml" },
    // 直连
    direct: { type: "http", behavior: "domain", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/direct.txt", path: "./ruleset/direct.yaml" },
    // 代理 
    proxy: { type: "http", behavior: "domain", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/proxy.txt", path: "./ruleset/proxy.yaml" },
    gfw: { type: "http", behavior: "domain", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/gfw.txt", path: "./ruleset/gfw.yaml" },
 
    // 策略组
    google: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/Google/Google_No_Resolve.yaml", path: "./ruleset/google.yaml" },
    microsoft: { type: "http", behavior: "classical", interval: 86400, url: "https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/refs/heads/master/rule/Clash/Microsoft/Microsoft_No_Resolve.yaml", path: "./ruleset/microsoft.yaml" },
    apple: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/Apple/Apple_Classical_No_Resolve.yaml", path: "./ruleset/apple.yaml" },
    icloud: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/iCloud/iCloud_No_Resolve.yaml", path: "./ruleset/icloud.yaml" },
    onedrive: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/OneDrive/OneDrive_No_Resolve.yaml", path: "./ruleset/onedrive.yaml" },
    github: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/GitHub/GitHub_No_Resolve.yaml", path: "./ruleset/github.yaml" },
    aol: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/AOL/AOL_No_Resolve.yaml", path: "./ruleset/aol.yaml" },
    yahoo: { type: "http", behavior: "classical", interval: 86400, url: "https://raw.githubusercontent.com/Fyftydt/personal-clash-rules/refs/heads/main/yahoo.yaml", path: "./ruleset/yahoo.yaml" },
    bing: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/Bing/Bing_No_Resolve.yaml", path: "./ruleset/bing.yaml" },
    spotify: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/Spotify/Spotify_No_Resolve.yaml", path: "./ruleset/spotify.yaml" },
    deepseek: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/deepseek.yaml", path: "./ruleset/deepseek.yaml" },
    telegram: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/blackmatrix7/ios_rule_script/raw/refs/heads/master/rule/Clash/Telegram/Telegram_No_Resolve.yaml", path: "./ruleset/telegram.yaml" },
    steam_direct: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/steam_direct.yaml", path: "./ruleset/steam_direct.yaml" },
    steam_proxy: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/steam_proxy.yaml", path: "./ruleset/steam_proxy.yaml" },

    // 常用软件
    applications: { type: "http", behavior: "classical", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/applications.txt", path: "./ruleset/applications.yaml" },
    proxy_application: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/proxy_application.yaml", path: "./ruleset/proxy_application.yaml" },
    direct_application: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/direct_application.yaml", path: "./ruleset/direct_application.yaml" },
    game_ruleset: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/game_ruleset.yaml", path: "./ruleset/game_ruleset.yaml" },

    // 网站
    reject_website: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/reject_website.yaml", path: "./ruleset/reject_website.yaml" },
    proxy_website: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/proxy_website.yaml", path: "./ruleset/proxy_website.yaml" },
    direct_website: { type: "http", behavior: "classical", interval: 86400, url: "https://github.com/Fyftydt/personal-clash-rules/raw/refs/heads/main/direct_website.yaml", path: "./ruleset/direct_website.yaml" },

    // 私有专用域名
    private: { type: "http", behavior: "domain", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/private.txt", path: "./ruleset/private.yaml" },
    // 不属于中国的国外网站
    "tld-not-cn": { type: "http", behavior: "domain", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/tld-not-cn.txt", path: "./ruleset/tld-not-cn.yaml" },
    // 中国大陆 IP 段
    cncidr: { type: "http", behavior: "ipcidr", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/cncidr.txt", path: "./ruleset/cncidr.yaml" },
    // 保留的内网 IP 地址
    lancidr: { type: "http", behavior: "ipcidr", interval: 86400, url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/lancidr.txt", path: "./ruleset/lancidr.yaml" }
  };

  // --- 7. 路由规则 --- (优先级 DOMAIN/DOMAIN-SUFFIX,GEOSITE,IP-ASN,RULE-SET,GEOIP。IPASN 和 GEOIP 必须加 no-resolve 防止 DNS 泄露)
  config["rules"] = [
    // 广告拦截
    "GEOSITE,category-ads-all,🚫 广告拦截",
    "RULE-SET,reject,🚫 广告拦截",
 
    // 局域网 私有 IP
    "GEOSITE,private,DIRECT",
    "GEOIP,lan,DIRECT,no-resolve",
    "RULE-SET,lancidr,DIRECT,no-resolve",         
    "RULE-SET,private,DIRECT", 

    // 网站
    "RULE-SET,reject_website,🚫 广告拦截",
    "RULE-SET,proxy_website,🚀 节点选择",
    "RULE-SET,direct_website,DIRECT",

    // 必须代理  
    "RULE-SET,github,🚀 节点选择",
    "RULE-SET,telegram,🚀 节点选择",  
    "RULE-SET,google,🚀 节点选择",
    "GEOSITE,google,🚀 节点选择",

    // 应用程序
    "RULE-SET,proxy_application,🚀 节点选择",
    "RULE-SET,direct_application,DIRECT",
    "RULE-SET,applications,DIRECT", 

    // GAME Ruleset
    "RULE-SET,game_ruleset,🎮 GAME",

    // Steam  
    "RULE-SET,steam_direct,🎮 Steam CN",
    "RULE-SET,steam_proxy,🎮 Steam 商店/聊天/工坊",

    // 独立策略组   
    "RULE-SET,spotify,🎵 Spotify",
    "RULE-SET,deepseek,🐋 DeepSeek",
    "RULE-SET,aol,🔍 YAHOO&AOL",
    "RULE-SET,yahoo,🔍 YAHOO&AOL",
    "RULE-SET,bing,🔍 Bing",
    "RULE-SET,onedrive,☁️ OneDrive",
    "RULE-SET,icloud,☁️ iCloud",
    "RULE-SET,apple,🍎 苹果服务",
    "GEOSITE,apple-cn,🍎 苹果服务",
    "RULE-SET,microsoft,🪟 微软服务",   // 部分与 Github Bing 冲突，放下面
    "DOMAIN-SUFFIX,speedtest.net,🚀 Speedtest",

    // 国内网站直连
    "GEOSITE,cn,DIRECT",                        // 中国大陆域名
    "GEOIP,CN,DIRECT,no-resolve",               // 中国 IP 
    "RULE-SET,cncidr,DIRECT,no-resolve",        // 中国 IP
    "RULE-SET,direct,DIRECT",
      
    // 代理
    "GEOSITE,geolocation-!cn,🚀 节点选择",
    "RULE-SET,proxy,🚀 节点选择",
    "RULE-SET,gfw,🚀 节点选择",
    "RULE-SET,tld-not-cn,🚀 节点选择",   

    // 兜底代理
    "MATCH,🐟 漏网之鱼"    
  ];
 
  return config;  
}
