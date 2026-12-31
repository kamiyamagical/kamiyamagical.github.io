---
name: 'ごみつなぎ'
order: 1
summary: '窓口の職員、収集担当者、家族が、ごみ出し支援の予定と結果を共有するWebアプリです。'
status: '試作版'
challenge: '収集できなかった後の確認では、担当の交代を依頼しただけで引き継ぎが済んだと思い込むと、確認が途中で止まるおそれがあります。'
decision: '引き継ぎの依頼と受諾を分け、相手が受諾するまでは元の窓口担当者が受け持つ仕組みにしました。利用者の役割に応じて操作権限も分けています。'
result: '架空のデータを使うローカル実証版で、MySQLを使った結合テストとOpenAPI定義の検証を行いました。'
stack: ['Go', 'MySQL', 'React', 'TypeScript', 'Docker Compose', 'OpenAPI']
github: 'https://github.com/kamiyamagical/gomi-tsunagi-portfolio'
---

サイバーエージェント主催の[Go Academy Drive](https://www.cyberagent.co.jp/techinfo/news/detail/id=33590)に個人で参加し、最終課題として制作しました。自治体の課題や既存のサービスを調べ、コンセプトと業務フローを自分で決めました。詳細な実装とレビューには生成AIを活用しました。
