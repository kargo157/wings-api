const fs = require('fs');
const path = require('path');
const yamlPath = path.join(__dirname, '..', 'openapi.yaml');
let code = fs.readFileSync(yamlPath, 'utf8');

const additionalRoute = `
  /api/deliveries/summary:
    get:
      tags:
        - Deliveries
      summary: Get delivery summary
      description: Retrieve shop orders grouped by scheduled delivery date and vehicle
      responses:
        "200":
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  data:
                    type: array
                    items:
                      type: object
                      properties:
                        date:
                          type: string
                          format: date
                        vehicles:
                          type: array
                          items:
                            type: object
                            properties:
                              vehicleId:
                                type: integer
                              registrationNumber:
                                type: string
                              vehicleType:
                                type: string
                              totalAssigned:
                                type: integer
                              totalDelivered:
                                type: integer
                              progress:
                                type: integer
                              orders:
                                type: array
                                items:
                                  type: object
                                  properties:
                                    orderId:
                                      type: string
                                    orderCode:
                                      type: string
                                    shopName:
                                      type: string
                                    status:
                                      type: string
                                    deliveredAt:
                                      type: string
                                      format: date-time
                                    amount:
                                      type: number
                                    deliveryDetails:
                                      type: object
`;

if (!code.includes('/api/deliveries/summary')) {
  code = code.replace('/api/deliveries:', additionalRoute.trim() + '\n\n  /api/deliveries:');
  fs.writeFileSync(yamlPath, code);
  console.log('Added OpenAPI summary spec.');
}
