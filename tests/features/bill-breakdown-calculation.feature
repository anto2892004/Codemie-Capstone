@EPMCDMETST-76737
Feature: Bill breakdown calculation with discount
  The system shows Subtotal, Discount amount and Final total, each with exactly two decimals,
  using integer cents (no floating-point drift). Rounding is half-up to the nearest cent (open decision OD-1).

  Background:
    Given the bill calculator page is open

  @FR-6 @AC-5 @AC-1 @FR-3 @smoke
  Scenario: Worked example 50.00 x 2 at 10 percent gives 90.00
    When the user calculates price "50.00", quantity "2" and discount "10"
    Then the results are shown with Subtotal "100.00", Discount amount "10.00" and Final total "90.00"

  @FR-4
  Scenario: Results area shows the three labelled lines
    When the user calculates price "50.00", quantity "2" and discount "10"
    Then the results area contains the labels "Subtotal:", "Discount amount:" and "Final total:"

  @FR-3 @FR-4 @AC-1 @AC-2 @AC-4 @NFR-3
  Scenario Outline: Breakdown values and two-decimal formatting
    When the user calculates price "<price>", quantity "<quantity>" and discount "<discount>"
    Then the results are shown with Subtotal "<subtotal>", Discount amount "<discount_amount>" and Final total "<final>"

    Examples:
      | price      | quantity | discount | subtotal          | discount_amount   | final             | note                           |
      | 50.00      | 2        |          | 100.00            | 0.00              | 100.00            | blank discount (AC-2)          |
      | 19.99      | 3        | 0        | 59.97             | 0.00              | 59.97             | 0 percent                      |
      | 100        | 1        | 100      | 100.00            | 100.00            | 0.00              | 100 percent                    |
      | 7          | 1        |          | 7.00              | 0.00              | 7.00              | whole number price (AC-4)      |
      | 7.5        | 2        | 50       | 15.00             | 7.50              | 7.50              | one decimal price (AC-4)       |
      | 19.99      | 3        | 12.5     | 59.97             | 7.50              | 52.47             | fractional percentage          |
      | 1234.56    | 10       | 15.25    | 12,345.60         | 1,882.70          | 10,462.90         | thousands separators           |
      | 1000000.00 | 10000    | 0        | 10,000,000,000.00 | 0.00              | 10,000,000,000.00 | maximum amounts                |
      | 1000000.00 | 10000    | 100      | 10,000,000,000.00 | 10,000,000,000.00 | 0.00              | maximum amounts at 100 percent |
      | 0.10       | 3        | 10       | 0.30              | 0.03              | 0.27              | no floating-point drift        |
      | 1.15       | 1        | 10       | 1.15              | 0.12              | 1.03              | no floating-point drift        |

  @FR-3 @OD-1 @NFR-3
  Scenario Outline: Discount amount is rounded half-up to the nearest cent
    When the user calculates price "<price>", quantity "1" and discount "<discount>"
    Then the results are shown with Subtotal "<subtotal>", Discount amount "<discount_amount>" and Final total "<final>"

    Examples:
      | price | discount | subtotal | discount_amount | final | exact discount in cents |
      | 0.01  | 50       | 0.01     | 0.01            | 0.00  | 0.5 (tie rounds up)     |
      | 0.05  | 10       | 0.05     | 0.01            | 0.04  | 0.5 (tie rounds up)     |
      | 0.04  | 10       | 0.04     | 0.00            | 0.04  | 0.4 (rounds down)       |
      | 0.01  | 49.99    | 0.01     | 0.00            | 0.01  | 0.4999 (rounds down)    |
      | 0.01  | 0.01     | 0.01     | 0.00            | 0.01  | 0.0001 (rounds down)    |
      | 0.09  | 10       | 0.09     | 0.01            | 0.08  | 0.9 (rounds up)         |
      | 0.99  | 33.33    | 0.99     | 0.33            | 0.66  | 32.9967 (rounds up)     |
      | 0.99  | 66.67    | 0.99     | 0.66            | 0.33  | 66.0033 (rounds down)   |

  @FR-3 @NFR-3
  Scenario: Rounded discount amount plus final total equals the subtotal
    When the user calculates price "0.07", quantity "3" and discount "33.33"
    Then the results are shown with Subtotal "0.21", Discount amount "0.07" and Final total "0.14"

  @FR-4
  Scenario: A second calculation replaces the previous breakdown
    Given the user has calculated price "50.00", quantity "2" and discount "10"
    When the user calculates price "20.00", quantity "1" and discount "25"
    Then the results are shown with Subtotal "20.00", Discount amount "5.00" and Final total "15.00"

  @FR-4
  Scenario: Clicking Calculate repeatedly gives the same result
    Given the user has entered price "50.00", quantity "2" and discount "10"
    When the user clicks Calculate twice
    Then the results are shown with Subtotal "100.00", Discount amount "10.00" and Final total "90.00"

  @FR-4 @NFR-2
  Scenario: Calculation can be triggered from the keyboard
    Given the user has entered price "50.00", quantity "2" and discount "10"
    When the user focuses the Calculate button and presses Enter
    Then the results are shown with Subtotal "100.00", Discount amount "10.00" and Final total "90.00"
